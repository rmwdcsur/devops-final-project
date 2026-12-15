const express = require('express');
const router = express.Router();
// const { api } = require('../keys');
const pool = require('../database');
const { isLoggedIn } = require('../lib/auth');




// Ruta pantalla nuevo reclamo
router.get('/nuevo/:id', isLoggedIn, async (req, res) => {
    const { id } = req.params;    
    res.render('reclamos/nuevo', { id });
    //res.render('llamados/nuevo');
});

// Ruta para registrar reclamo
router.post('/nuevo/:id', isLoggedIn , async (req, res) => {
    const { id } = req.params;
    const { motivo } = req.body;
    const logged_user = req.session.passport.user; // OBTENGO EL USER ID DEL USUARIO LOGEADO
    const reclamo = {
        id:0,
        llamado_id: id,        
        motivo_reclamo: motivo,
        user_id: logged_user
    };
    await pool.query('INSERT INTO llamados_reclamos SET ?', [reclamo]);
    req.flash('success', 'Reclamo registrado correctamente.');
    res.redirect('/llamados');
});

// Ruta para listar reclamos asociados a un llamado
router.get('/listar/:id', isLoggedIn, async (req, res) => {
    const { id } = req.params;
    const reclamos = await pool.query('SELECT DATE_FORMAT(r.fecha, "%d/%c/%y %H:%i") as fecha, r.motivo_reclamo as motivo, r.fecha as fecha_reclamo, u.username as username FROM llamados_reclamos r INNER JOIN users u ON r.user_id = u.id WHERE r.llamado_id = ? ORDER BY fecha DESC', [id]);
    //let llamados = await pool.query('call listar_llamados');
    //reclamos = reclamos[0];
    if (reclamos.length < 1) {
        req.flash('message', 'Llamado sin reclamos registrados!');
        res.redirect('/llamados');
    } else {
        res.render('reclamos/listar', { reclamos });
    }    
});

module.exports = router;