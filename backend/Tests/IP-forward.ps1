#This is a Powershell code to test forwarded IPs for the World Map. You can use these if you host the project locally
#and want some IPs show up that are different to local/docker ip as these two ips cannot show up on the worldmap!


$samples = @(
  @{ ip = "8.8.8.8";          user = "admin' OR 1=1 --";         pw = "x" },
  @{ ip = "1.1.1.1";          user = "<script>alert(1)</script>"; pw = "x" },
  @{ ip = "114.114.114.114";  user = "root";                      pw = "123456" },
  @{ ip = "77.88.8.8";        user = "admin";                     pw = "admin" },
  @{ ip = "200.221.11.100";   user = "../../etc/passwd";          pw = "x" },
  @{ ip = "202.108.22.5";     user = "test";                      pw = "password" },
  @{ ip = "213.186.33.5";     user = "user";                      pw = "qwerty" },
  @{ ip = "208.67.222.222";   user = "administrator";             pw = "letmein" }
)

foreach ($s in $samples) {
  $body = @{ username = $s.user; password = $s.pw } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri http://localhost:8000/ingest/login `
    -ContentType "application/json" `
    -Headers @{ "X-Forwarded-For" = $s.ip } -Body $body | Out-Null
}

# Make one IP "attack" repeatedly, so the counts differ
1..6 | ForEach-Object {
  $body = @{ username = "admin"; password = "pass$_" } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri http://localhost:8000/ingest/login `
    -ContentType "application/json" -Headers @{ "X-Forwarded-For" = "114.114.114.114" } -Body $body | Out-Null
}