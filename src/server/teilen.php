<?php
// Geteilte Links: hunger.sebastianmeger.de/rezept/gulasch (Weiterleitung hierher in .htaccess).
// WhatsApp & Co. lesen hier Titel und Foto, Menschen landen sofort in der App.
// Adresse und öffentlichen Schlüssel der Datenbank setzt der Build ein (vite.config.js).
const SUPABASE = '__SUPABASE_URL__';
const KEY = '__SUPABASE_ANON_KEY__';

function load(string $url, array $headers = []): ?string {
    $request = curl_init($url);
    curl_setopt_array($request, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6, CURLOPT_HTTPHEADER => $headers]);
    $body = curl_exec($request);
    return curl_getinfo($request, CURLINFO_RESPONSE_CODE) === 200 ? $body : null;
}

// Fotos sind teils zu groß für eine Vorschau. Passender Ausschnitt als JPEG.
function preview(string $url): ?string {
    if (!str_starts_with($url, SUPABASE . '/storage/')) return null;
    $data = load($url);
    $photo = $data && function_exists('imagecreatefromstring') ? @imagecreatefromstring($data) : false;
    if (!$photo) return null;
    [$width, $height] = [imagesx($photo), imagesy($photo)];
    $scale = max(1200 / $width, 630 / $height);
    [$cutWidth, $cutHeight] = [(int) (1200 / $scale), (int) (630 / $scale)];
    $result = imagecreatetruecolor(1200, 630);
    imagecopyresampled($result, $photo, 0, 0, intdiv($width - $cutWidth, 2), intdiv($height - $cutHeight, 2), 1200, 630, $cutWidth, $cutHeight);
    ob_start();
    imagejpeg($result, null, 80);
    return ob_get_clean();
}

$slug = $_GET['r'] ?? '';
if (!is_string($slug) || !preg_match('/^[a-z0-9-]{1,200}$/D', $slug)) {
    header('Location: ./', true, 302);
    exit;
}

$rows = json_decode(load(SUPABASE . "/rest/v1/recipes?slug=eq.$slug&select=title,duration,tags,image_url", ['apikey: ' . KEY]) ?? '', true);
$recipe = $rows[0] ?? null;

if (isset($_GET['bild'])) {
    $photo = $recipe && $recipe['image_url'] ? preview($recipe['image_url']) : null;
    if (!$photo) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: image/jpeg');
    header('Cache-Control: public, max-age=604800');
    echo $photo;
    exit;
}

$base = 'https://' . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/';
$text = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
$title = $recipe['title'] ?? 'Rezept';
$details = implode(' · ', array_filter([$recipe['duration'] ?? '', implode(', ', $recipe['tags'] ?? [])]));
$app = "$base#/rezept/$slug";
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $text($title) ?></title>
<meta property="og:type" content="article">
<meta property="og:site_name" content="Hunger">
<meta property="og:title" content="<?= $text($title) ?>">
<meta property="og:description" content="<?= $text($details) ?>">
<meta property="og:url" content="<?= $text("{$base}rezept/$slug") ?>">
<?php if (!empty($recipe['image_url'])): ?>
<meta property="og:image" content="<?= $text("{$base}rezept/$slug.jpg?" . crc32($recipe['image_url'])) ?>">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<?php endif ?>
<script>location.replace(<?= json_encode($app, JSON_HEX_TAG) ?>)</script>
</head>
<body><p><a href="<?= $text($app) ?>">Zum Rezept</a></p></body>
</html>
