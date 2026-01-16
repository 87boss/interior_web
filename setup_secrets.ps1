
$secrets = @{
    "DATABASE_URL" = "postgresql://postgres.qjqicmkxyedwwnmutpkr:Web-75031229@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
    "DIRECT_URL" = "postgresql://postgres.qjqicmkxyedwwnmutpkr:Web-75031229@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres"
    "NEXTAUTH_SECRET" = "nZq5jWynYzbvlLA3O00Ea4m9Wkipqg4S5spLe9PqTHM="
}

foreach ($key in $secrets.Keys) {
    Write-Host "Setting secret: $key"
    $value = $secrets[$key]
    $process = Start-Process -FilePath "firebase" -ArgumentList "apphosting:secrets:set", $key, "--project", "interior-web-2026" -PassThru -NoNewWindow -RedirectStandardInput "input.txt"
    # Piping in PowerShell for external commands can be tricky, using echo | standard
    cmd /c "echo $value| firebase apphosting:secrets:set $key --project interior-web-2026"
}
