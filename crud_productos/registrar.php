<?php
// Indica que la respuesta del servidor será en formato JSON
header('Content-Type: application/json; charset=utf-8');
require_once "Modelo/Productos.php";

$producto = new Productos();
// Lee la acción enviada por POST o GET
$accion = $_POST['accion'] ?? $_GET['accion'] ?? '';

try {
    switch ($accion) {
        case 'listar':
            // Devuelve la lista completa de productos
            echo json_encode(["status" => "success", "data" => $producto->listar()]);
            break;

        case 'registrar':
            // Sanitiza y valida los campos recibidos del formulario
            $nombre = trim($_POST['nombre'] ?? '');
            $descripcion = trim($_POST['descripcion'] ?? '');
            $precio = floatval($_POST['precio'] ?? 0);
            $cantidad = intval($_POST['cantidad'] ?? 0);
            $agotado = isset($_POST['agotado']) && $_POST['agotado'] == '1' ? 1 : 0;

            if (empty($nombre) || $precio < 0 || $cantidad < 0) {
                echo json_encode(["status" => "error", "message" => "Verifica los datos ingresados."]);
                exit;
            }

            $producto->registrar($nombre, $descripcion, $precio, $cantidad, $agotado);
            echo json_encode(["status" => "success", "message" => "Producto registrado correctamente."]);
            break;

        case 'actualizar':
            // Valida y actualiza un producto existente
            $id = intval($_POST['id'] ?? 0);
            $nombre = trim($_POST['nombre'] ?? '');
            $descripcion = trim($_POST['descripcion'] ?? '');
            $precio = floatval($_POST['precio'] ?? 0);
            $cantidad = intval($_POST['cantidad'] ?? 0);
            $agotado = isset($_POST['agotado']) && $_POST['agotado'] == '1' ? 1 : 0;

            if ($id <= 0 || empty($nombre)) {
                echo json_encode(["status" => "error", "message" => "Datos inválidos para actualizar."]);
                exit;
            }

            $producto->actualizar($id, $nombre, $descripcion, $precio, $cantidad, $agotado);
            echo json_encode(["status" => "success", "message" => "Producto actualizado correctamente."]);
            break;

        case 'toggle_agotado':
            // Cambia el estado de agotado directamente desde la tabla
            $id = intval($_POST['id'] ?? 0);
            $agotado = intval($_POST['agotado'] ?? 0);

            if ($id <= 0) {
                echo json_encode(["status" => "error", "message" => "ID inválido."]);
                exit;
            }

            $producto->cambiarEstadoAgotado($id, $agotado);
            $msg = $agotado == 1 ? "Producto marcado como AGOTADO." : "Producto marcado como DISPONIBLE.";
            echo json_encode(["status" => "success", "message" => $msg]);
            break;

        case 'eliminar':
            // Elimina el registro seleccionado
            $id = intval($_POST['id'] ?? 0);
            if ($id <= 0) {
                echo json_encode(["status" => "error", "message" => "ID inválido."]);
                exit;
            }

            $producto->eliminar($id);
            echo json_encode(["status" => "success", "message" => "Producto eliminado."]);
            break;

        default:
            // Acción no reconocida
            echo json_encode(["status" => "error", "message" => "Acción no válida."]);
            break;
    }
} catch (Exception $e) {
    // Captura cualquier excepción inesperada
    echo json_encode(["status" => "error", "message" => "Error del servidor: " . $e->getMessage()]);
}
?>