const canvas = document.getElementById("gameCanvas");
// ゲーム画面の横幅を「480ピクセル」に設定します
canvas.width = 480;
// ゲーム画面の縦幅を「640ピクセル」に設定します
canvas.height = 640;
// キャンバスに2D（平面）の絵を描くための「筆とパレットのセット（コンテキスト）」を取得します
const ctx = canvas.getContext("2d");

// 自機（プレイヤー）の情報をまとめたデータを作ります
const player = {
  x:     210, //画面の左端から数えた、自機の横の位置（初期位置）
  y:     580, // 画面の上端から数えた、自機の縦の位置（初期位置）
  w:     60,  // 自機の横幅（60ピクセル）
  h:     60, // 自機の縦幅（60ピクセル)
  speed:  5 // キーボードを押したときに、一度に動く速さ
};

// 画面内にあるすべての「弾」のデータをまとめて入れておくための、空のリスト（配列）
let bullets = [];

// 敵を入れる配列 (最初は空)
let enemies = []; // 画面内にあるすべての「敵」のデータをまとめて入れておくための、空のリスト（配列）を用意します

// 新しい敵を1体作って、敵のリスト（enemies）に追加する命令（関数）を定義します
function addEnemy() {
  // 敵のリストの末尾に、新しい敵のデータを「プッシュ（追加）」します
  enemies.push({
    // 横の位置（x）を、画面の横幅に収まる範囲（0〜440の間）でランダムに決めます
    x: Math.random() * (canvas.width - 40),
    // 縦の位置（y）を「-40」に設定し、画面のすぐ上の見えない場所からスタートさせます
    y: -40,                                   
    w: 40,                                    // 敵の横幅（40ピクセル）                                  
    h: 40,                                    // 敵の縦幅（40ピクセル）
    speed: 2                                  // 敵が下に落ちていく速さ
  })
}

// 1500ミリ秒（1.5秒）経つごとに、上で作った「addEnemy（敵を追加する命令）」をずっと繰り返し実行します
setInterval(addEnemy, 750);  // 1.5秒ごとに１体追加
 
// いまキーボードのどのキーが押されているかを記憶するための、空の記録帳（オブジェクト）を用意します
const keys = {};
// キーボードのキーが「押された（keydown）」とき、そのキーの名前（e.key）を「true（押されている）」と記録します
document.addEventListener("keydown", function(e) { keys[e.key] = true; });
// キーボードのキーが「離された（keyup）」とき、そのキーの名前（e.key）を「false（押されていない）」に戻します
document.addEventListener("keyup",   function(e) { keys[e.key] = false; });

// ゲーム画面が「クリック（click）」されたときに実行する処理を設定します
canvas.addEventListener("click", function(e) {
  // ブラウザ上のゲーム画面の正確な位置やサイズ（実際の見た目の大きさ）を取得します
  const rect = canvas.getBoundingClientRect();
  // 実際の画面サイズと、プログラム上のサイズ（480）との「横幅の比率」を計算します
  const scaleX = canvas.width / rect.width;
  // 実際の画面サイズと、プログラム上のサイズ（640）との「縦幅の比率」を計算します
  const scaleY = canvas.height / rect.height;
  // クリックされた正確な「横の位置」を、プログラム上の座標（0〜480）に変換します
  const clickX = (e.clientX - rect.left) * scaleX;
  // クリックされた正確な「縦の位置」を、プログラム上の座標（0〜640）に変換します
  const clickY = (e.clientY - rect.top)  * scaleY;
  // 弾が発射されるスタート地点（自機の中心の横位置）を計算します
  const fromX = player.x + player.w / 2;
  // 弾が発射されるスタート地点（自機の中心の縦位置）を計算します
  const fromY = player.y + player.h / 2;
  // 自機からクリックされた場所までの「横の距離」を計算します
  const dx = clickX - fromX;
  // 自機からクリックされた場所までの「縦の距離」を計算します
  const dy = clickY - fromY;
  // 三平方の定理を使って、自機からクリックされた場所までの「直線距離」を計算します
  const dist = Math.sqrt(dx * dx + dy * dy);
  // 弾のリストに、位置（x, y）と、1フレームごとに進む方向と速さ（vx, vy）を計算して追加します（※8は弾の速度）
  bullets.push({ x: fromX, y: fromY, vx: dx / dist * 8, vy: dy / dist * 8 });
});

// 当たり判定の関数：弾bが敵eの中に入っているか調べる
function isHit(b, e) {
  return (
    b.x > e.x &&
    b.x < e.x + e.w &&
    b.y > e.y &&
    b.y < e.y + e.h
  );
}
// ゲームの画面を何度も更新し、動いているように見せるためのメインの命令（関数）です
function gameLoop() {

  // もし左矢印キー（ArrowLeft）が押されていたら、自機の横位置（x）をスピード分だけ左に引きます
  if (keys["ArrowLeft"])  { player.x -= player.speed; }
  // もし右矢印キー（ArrowRight）が押されていたら、自機の横位置（x）をスピード分だけ右に足します
  if (keys["ArrowRight"]) { player.x += player.speed; }
  // もし自機が画面の左端（0）より外に出てしまったら、左端（0）でぴったり止めます
  if (player.x < 0) { player.x = 0; }
  // もし自機が画面の右端より外に出てしまったら、右端の手前でぴったり止めます
  if (player.x + player.w > canvas.width) { player.x = canvas.width - player.w; }

  // 弾を動かす処理：リストにあるすべての弾を順番に処理します
  for (let i = 0; i < bullets.length; i++) {
    // それぞれの弾の横位置（x）に、移動速度（vx）を足して前に進めます
    bullets[i].x += bullets[i].vx;
    // それぞれの弾の縦位置（y）に、移動速度（vy）を足して前に進めます
    bullets[i].y += bullets[i].vy;
  }

  // 弾の処理: 画面外または敵に命中したら消す
    bullets = bullets.filter(function(b) {
        // 画面外なら消す (戻り値を false にしてリストから除外する)
        if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
            return false;
        }
        
        // 敵に当たったら、その敵も消して、弾も消す
        for (let i = enemies.length - 1; i >= 0; i--) {
            if (isHit(b, enemies[i])) { // ★ enemies[i] から enemies[i] に修正
                enemies.splice(i, 1); // 敵を消す
                return false; // 弾も消す
            }
        }
        return true; // どれにもあたっていなければ残す
    });
  
  // 敵を動かす
  for (let i = 0; i < enemies.length; i++) {
    enemies [i].y += enemies[i].speed;
  }
  // 画面下に出た敵を消す
  enemies = enemies.filter(function(e) {
    return e.y < canvas.height + 40;
  });
 
  // 画面を描く処理：筆の色を「黒色（#000）」に設定します
  ctx.fillStyle = "#000";
  // ゲーム画面全体（左上0,0から画面サイズ分）を黒色の四角で塗りつぶして、前のフレームの絵を消します
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 自機を描く処理：筆の色を「スカイブルー（#87ceeb）」に設定します
  ctx.fillStyle = "#87ceeb";
  // 設定された自機の位置（x, y）と大きさ（w, h）の四角形を描きます
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // 弾を描く処理：筆の色を「黄色（#ffff00）」に設定します
  ctx.fillStyle = "#ffff00";
  // リストにあるすべての弾を順番に円の形にして描いていきます
  for (let i = 0; i < bullets.length; i++) {
    // 「今から図形を描きます」という合図です
    ctx.beginPath();
    // 弾の位置（x, y）を中心に、半径6ピクセル、角度0から360度（Math.PI * 2）の「円」の線を作ります
    ctx.arc(bullets[i].x, bullets[i].y, 6, 0, Math.PI * 2);
    // 作った円の線の内側を、黄色で塗りつぶします
    ctx.fill();
  }
  
  // 敵
  ctx.fillStyle = "#ff4444";
  for (let i = 0; i <enemies. length; i++) {
    ctx.fillRect(enemies[i].x, enemies[i].y, enemies[i].w, enemies[i].h);
  }
  
  requestAnimationFrame(gameLoop);
}

gameLoop();