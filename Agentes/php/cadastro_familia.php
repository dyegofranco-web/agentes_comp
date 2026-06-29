<?php
// Placeholder para cadastro de família.

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nome_responsavel = $_POST['nome_responsavel'] ?? '';
    $rua = $_POST['rua'] ?? '';
    $bairro = $_POST['bairro'] ?? '';
    $numero_casa = $_POST['numero_casa'] ?? '';
    $total_residentes = $_POST['total_residentes'] ?? '';
    $condicoes_saude = $_POST['condicoes_saude'] ?? '';
    $focos_doencas = $_POST['focos_doencas'] ?? '';
    $observacoes = $_POST['observacoes'] ?? '';
    $data_visita = $_POST['data_visita'] ?? '';
    $contato = $_POST['contato'] ?? '';

    // Aqui será feita a inserção no banco.

    echo "Família cadastrada com sucesso! Responsável: $nome_responsavel";
}
?>
