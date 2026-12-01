<?php
// Clase encargada de establecer la conexión con la base de datos mediante PDO
class Conexion {
    public static function conectar() {
        $host = "localhost"; // Servidor de base de datos
        $db = "crud_productos"; // Nombre de la base de datos
        $user = "root"; // Usuario de MySQL
        $pass = ""; // Contraseña de MySQL (ajustar según tu entorno local)

        try {
            // Crea la instancia PDO con codificación UTF-8
            $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
            // Lanza excepciones ante errores de SQL
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            // Devuelve los resultados como array asociativo por defecto
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            return $pdo;
        } catch (PDOException $e) {
            // Responde en formato JSON si falla la conexión
            die(json_encode([
                "status" => "error",
                "message" => "Error de conexión a la base de datos: " . $e->getMessage()
            ]));
        }
    }
}
?>