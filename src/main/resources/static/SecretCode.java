// $bytes = New-Object byte[] 32
// $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
// $rng.GetBytes($bytes)
// $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
// $rng.Dispose()



// My SQL Password connecting 
// $secure = Read-Host "Enter your current MySQL root password" -AsSecureString
// $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
// try {
//     $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
// }
// finally {
//     [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
// }