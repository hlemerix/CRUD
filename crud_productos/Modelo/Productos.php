<?php
require_once "conexion.php";

// Modelo que encapsula las operaciones CRUD y la lógica de stock/agotado
class Productos {
    private $db;

    public function __construct() {
        // Obtiene la conexión activa desde la clase Conexion
        $this->db = Conexion::conectar();
    }

    // Obtiene todos los productos ordenados del más reciente al más antiguo
    public function listar() {
        $stmt = $this->db->query("SELECT * FROM productos ORDER BY id DESC");
        return $stmt->fetchAll();
    }

    // Registra un nuevo producto manteniendo coherencia entre 'agotado' y 'cantidad'
    public function registrar($nombre, $descripcion, $precio, $cantidad, $agotado) {
        if ($agotado == 1) {
            // Si se marca agotado, el stock pasa a 0
            $cantidad = 0;
        } elseif ($cantidad <= 0) {
            // Si la cantidad es 0 o menor, se marca automáticamente como agotado
            $agotado = 1;
        }

        $sql = "INSERT INTO productos (nombre, descripcion, precio, cantidad, agotado) 
                VALUES (:nombre, :descripcion, :precio, :cantidad, :agotado)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':nombre' => $nombre,
            ':descripcion' => $descripcion,
            ':precio' => $precio,
            ':cantidad' => $cantidad,
            ':agotado' => $agotado
        ]);
    }

    // Actualiza un producto existente por su ID
    public function actualizar($id, $nombre, $descripcion, $precio, $cantidad, $agotado) {
        if ($agotado == 1) {
            $cantidad = 0;
        } elseif ($cantidad <= 0) {
            $agotado = 1;
        }

        $sql = "UPDATE productos 
                SET nombre = :nombre, descripcion = :descripcion, precio = :precio, 
                    cantidad = :cantidad, agotado = :agotado 
                WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ':id' => $id,
            ':nombre' => $nombre,
            ':descripcion' => $descripcion,
            ':precio' => $precio,
            ':cantidad' => $cantidad,
            ':agotado' => $agotado
        ]);
    }

    // Alterna rápidamente el estado de agotado (1) o disponible (0)
    public function cambiarEstadoAgotado($id, $agotado) {
        if ($agotado == 1) {
            // Marca como agotado y deja la cantidad en 0
            $sql = "UPDATE productos SET agotado = 1, cantidad = 0 WHERE id = :id";
        } else {
            // Marca como disponible; si la cantidad era 0, asigna 1 unidad por defecto
            $sql = "UPDATE productos SET agotado = 0, cantidad = IF(cantidad = 0, 1, cantidad) WHERE id = :id";
        }
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([':id' => $id]);
    }

    // Elimina un producto por su ID
    public function eliminar($id) {
        $stmt = $this->db->prepare("DELETE FROM productos WHERE id = :id");
        return $stmt->execute([':id' => $id]);
    }
}
?>