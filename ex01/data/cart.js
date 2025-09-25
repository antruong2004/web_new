const express = require("express");
const sql = require("mssql");

const router = express.Router();

// Lấy giỏ hàng
router.get("/", async (req, res) => {
    try {
        const result = await sql.query(`
            SELECT c.id, p.name, p.price, p.image, c.quantity
            FROM Cart c
            JOIN Products p ON c.productId = p.id
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi lấy giỏ hàng");
    }
});

// Đếm số lượng sản phẩm
router.get("/count", async (req, res) => {
    try {
        const result = await sql.query("SELECT SUM(quantity) AS count FROM Cart");
        res.json({ count: result.recordset[0].count || 0 });
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi đếm giỏ hàng");
    }
});

// Thêm sản phẩm vào giỏ
router.post("/", async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Kiểm tra sản phẩm đã tồn tại chưa
        const check = await sql.query(`SELECT * FROM Cart WHERE productId = ${productId}`);
        if (check.recordset.length > 0) {
            await sql.query(`
                UPDATE Cart SET quantity = quantity + ${quantity}
                WHERE productId = ${productId}
            `);
        } else {
            await sql.query(`
                INSERT INTO Cart (productId, quantity) VALUES (${productId}, ${quantity})
            `);
        }

        res.json({ message: "Đã thêm vào giỏ hàng" });
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi thêm giỏ hàng");
    }
});

// Cập nhật số lượng
router.put("/:id", async (req, res) => {
    try {
        const { quantity } = req.body;
        await sql.query(`UPDATE Cart SET quantity = ${quantity} WHERE id = ${req.params.id}`);
        res.json({ message: "Cập nhật thành công" });
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi cập nhật giỏ hàng");
    }
});

// Xóa sản phẩm khỏi giỏ
router.delete("/:id", async (req, res) => {
    try {
        await sql.query(`DELETE FROM Cart WHERE id = ${req.params.id}`);
        res.json({ message: "Xóa thành công" });
    } catch (err) {
        console.error(err);
        res.status(500).send("Lỗi xóa giỏ hàng");
    }
});

module.exports = router;
