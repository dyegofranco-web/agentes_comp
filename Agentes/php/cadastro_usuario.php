<?php
// Placeholder para cadastro de usuário.

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nome = $_POST['nome'] ?? '';
    $email = $_POST['email'] ?? '';
    $senha = $_POST['senha'] ?? '';

    // Aqui será feita a inserção no banco.

    echo "Usuário cadastrado com sucesso! Nome: $nome, Email: $email";
}
?>
