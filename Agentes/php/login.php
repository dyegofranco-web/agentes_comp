<?php
// Placeholder para autenticação de usuário.

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $_POST['email'] ?? '';
    $senha = $_POST['senha'] ?? '';

    // Aqui vai a validação com o banco de dados futuramente.
    
    if ($email == "admin@teste.com" && $senha == "123456") {
        echo "Login bem-sucedido!";
        // header("Location: dashboard.html");
    } else {
        echo "Email ou senha incorretos.";
    }
}
?>
