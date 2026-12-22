<?php
// Helper used by START_BLOODCONNECT.bat (kept out of the .bat to avoid cmd quoting issues).
mysqli_report(MYSQLI_REPORT_OFF);
$mode = $argv[1] ?? 'check';
$db = 'blood_donation_db';

$c = @mysqli_connect('127.0.0.1', 'root', '');
if (!$c) {
    exit(1);
}
if ($mode === 'check') {
    exit(0);
}

mysqli_query($c, "CREATE DATABASE IF NOT EXISTS $db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
mysqli_select_db($c, $db);

if ($mode === 'init') {
    $r = mysqli_query($c, "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$db'");
    $row = $r ? mysqli_fetch_row($r) : null;
    $tableCount = $row ? (int)$row[0] : 0;

    // If fewer than 5 tables, it definitely needs import
    if ($tableCount < 5) {
        exit(2);
    }

    // If users table exists, verify full presentation dataset is present (at least 20 users)
    $uRes = mysqli_query($c, "SELECT COUNT(*) FROM users");
    if ($uRes) {
        $uRow = mysqli_fetch_row($uRes);
        $userCount = $uRow ? (int)$uRow[0] : 0;
        if ($userCount < 20) {
            exit(2); // re-import full seed dataset with 20 donors and 14 recipients
        }
    } else {
        exit(2);
    }

    exit(0);
}

if ($mode === 'import') {
    $sqlFile = __DIR__ . '/blood_donation_db.sql';
    if (!file_exists($sqlFile)) {
        exit(3);
    }
    $sql = file_get_contents($sqlFile);
    if (mysqli_multi_query($c, $sql)) {
        do {
            if ($result = mysqli_store_result($c)) {
                mysqli_free_result($result);
            }
        } while (mysqli_more_results($c) && mysqli_next_result($c));
    }
    exit(0);
}
