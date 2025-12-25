$baseUrl = "http://localhost:3000"

function Test-Step {
    param($name, $cmd)
    Write-Host "Please wait, running: $name" -ForegroundColor Cyan
    try {
        $res = Invoke-Expression $cmd
        Write-Host "Success" -ForegroundColor Green
        return $res
    } catch {
        Write-Host "Failed: $_" -ForegroundColor Red
        return $null
    }
}

# 1. Register Admin
$adminBody = @{ username="admin"; password="password"; role="admin" } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $adminBody -ContentType "application/json"
Write-Host "Registered Admin"

# 2. Register Member 1
$member1Body = @{ username="member1"; password="password"; role="member" } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $member1Body -ContentType "application/json"
Write-Host "Registered Member 1"

# 3. Register Member 2
$member2Body = @{ username="member2"; password="password"; role="member" } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $member2Body -ContentType "application/json"
Write-Host "Registered Member 2"

# 4. Login Admin
$adminLogin = @{ username="admin"; password="password" } | ConvertTo-Json
$adminRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $adminLogin -ContentType "application/json"
$adminToken = $adminRes.token
Write-Host "Admin Logged In"

# 5. Login Member 1
$member1Login = @{ username="member1"; password="password" } | ConvertTo-Json
$member1Res = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $member1Login -ContentType "application/json"
$member1Token = $member1Res.token
Write-Host "Member 1 Logged In"

# 6. Login Member 2
$member2Login = @{ username="member2"; password="password" } | ConvertTo-Json
$member2Res = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $member2Login -ContentType "application/json"
$member2Token = $member2Res.token
Write-Host "Member 2 Logged In"

# 7. List Articles (Public)
$articles = Invoke-RestMethod -Uri "$baseUrl/articles" -Method Get
Write-Host "Fetched Articles (Public): $($articles.Count)"

# 8. Create Article (Member 1)
$articleBody = @{ title="Member 1 Article"; content="Content by member 1" } | ConvertTo-Json
$headers1 = @{ Authorization="Bearer $member1Token" }
$newArticleRes = Invoke-RestMethod -Uri "$baseUrl/articles" -Method Post -Body $articleBody -Headers $headers1 -ContentType "application/json"
$articleId = $newArticleRes.article.id
Write-Host "Created Article ID: $articleId (by Member 1)"

# 9. Update Article (Member 1) - Should Succeed
$updateBody = @{ title="Updated by Member 1" } | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "$baseUrl/articles/$articleId" -Method Put -Body $updateBody -Headers $headers1 -ContentType "application/json"
    Write-Host "Update by Owner (Member 1): Success" -ForegroundColor Green
} catch {
    Write-Host "Update by Owner (Member 1): Failed" -ForegroundColor Red
}

# 10. Update Article (Member 2) - Should Fail
$headers2 = @{ Authorization="Bearer $member2Token" }
try {
    Invoke-RestMethod -Uri "$baseUrl/articles/$articleId" -Method Put -Body $updateBody -Headers $headers2 -ContentType "application/json"
    Write-Host "Update by Non-Owner (Member 2): Success (Unexpected)" -ForegroundColor Red
} catch {
    Write-Host "Update by Non-Owner (Member 2): Failed (Expected)" -ForegroundColor Green
}

# 11. Update Article (Admin) - Should Succeed
$headersAdmin = @{ Authorization="Bearer $adminToken" }
try {
    Invoke-RestMethod -Uri "$baseUrl/articles/$articleId" -Method Put -Body $updateBody -Headers $headersAdmin -ContentType "application/json"
    Write-Host "Update by Admin: Success" -ForegroundColor Green
} catch {
    Write-Host "Update by Admin: Failed" -ForegroundColor Red
}

# 12. Delete Article (Admin) - Should Succeed
try {
    Invoke-RestMethod -Uri "$baseUrl/articles/$articleId" -Method Delete -Headers $headersAdmin
    Write-Host "Delete by Admin: Success" -ForegroundColor Green
} catch {
    Write-Host "Delete by Admin: Failed" -ForegroundColor Red
}
