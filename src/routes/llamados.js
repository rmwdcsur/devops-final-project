const express = require('express');
const router = express.Router();
const { api } = require('../keys');
const pool = require('../database');
const { isLoggedIn } = require('../lib/auth');

// Ruta pantalla nuevo llamado
router.get('/nuevo', isLoggedIn, async (req, res) => {
    res.render('llamados/nuevo', { api});
    //res.render('llamados/nuevo');
});

// Ruta helper COSTO de llamado
router.post('/costoLlamado', isLoggedIn, async (req, res) => {
    const { matricula } = req.body;
    const llamadosXmatricula = await pool.query('SELECT count(1) as llamados FROM llamados WHERE YEAR(fecha_llamada) = YEAR(current_date()) AND MONTH(fecha_llamada) = MONTH(current_date()) AND deleted IS NULL AND matricula = ?', [matricula]);    
    const { llamados } = llamadosXmatricula[0];
    if (llamados > 0){
        res.send('Tiene Costo! (' + llamados +')');
    } else {
        res.send('Sin Costo');
    }
});

// Ruta para enviar datos llamado
router.post('/nuevo', isLoggedIn, async (req, res) => {
    const { socio_id, matricula, telefono, direccion, motivo, medico_id, medico_apellido } = req.body;
    const logged_user = req.session.passport.user; // OBTENGO EL USER ID DEL USUARIO LOGEADO
    const nuevo_llamado = {
        id:0,
        socio_id,        
        matricula,        
        telefono,
        direccion,
        motivo,
        medico_id,
        medico_apellido,
        user_id: logged_user
    };
    if (matricula == '' || medico_id == '') {
        req.flash('message', 'Complete todos los campos!');
        console.log("param matricula: " + matricula);
        console.log("param medico id: " + medico_id);
        res.redirect('/llamados/nuevo');
    } else {
        await pool.query('INSERT INTO llamados SET ?', [nuevo_llamado]);
        req.flash('success', 'Llamado registrado correctamente.');
        res.redirect('/llamados');
    }
});

// Ruta para listar TODOS los llamados
router.get('/', async (req, res) => {
    //const llamados = await pool.query('SELECT l.id, matricula, DATE_FORMAT(fecha_llamada, "%d/%c/%y %H:%i") as fecha, telefono, direccion, motivo, medico_apellido, username, fecha_llamada FROM llamados l INNER JOIN users u ON l.user_id = u.id AND deleted is NULL ORDER BY fecha_llamada DESC  limit 500');
    let llamados = await pool.query('call listar_llamados');
    llamados = llamados[0];
    res.render('llamados/listar', { llamados });
});
// Ruta para buscar llamados x Matricula
router.post('/buscar', async (req, res) => {
    const { unaMatricula } = req.body;    
    let llamados = await pool.query('call listar_llamados_x_matricula(?)', [unaMatricula]);
    llamados = llamados[0];    
    res.render('llamados/listar', { llamados });
});

// Ruta para listar y Editar Mis llamados
router.get('/miLista', isLoggedIn, async (req, res) => {
    const logged_user = req.session.passport.user; // OBTENGO EL USER ID DEL USUARIO LOGEADO
    //const llamados = await pool.query('SELECT * FROM llamados WHERE user_id = ? AND deleted is NULL ORDER BY fecha_llamada DESC', [logged_user]);
    const llamados = await pool.query('SELECT id, DATE_FORMAT(fecha_llamada, "%d/%c/%y %H:%i") as fecha, matricula, telefono, direccion, motivo, medico_apellido, fecha_llamada FROM llamados WHERE user_id = ? AND deleted is NULL ORDER BY fecha_llamada DESC', [logged_user]);    
    res.render('llamados/miLista', { llamados });
});
// Ruta para eliminar un llamado
router.get('/delete/:id', isLoggedIn, async (req, res) => {
    const { id } = req.params;
    // await pool.query('DELETE FROM llamados WHERE id = ?', [id]);
    await pool.query('UPDATE llamados SET deleted = 1 WHERE id = ?', [id]);
    req.flash('success', 'Llamado eliminado correctamente.');
    res.redirect('/llamados/miLista');
});
// Ruta para registrar Clave Roja
router.get('/claveRoja/:id', isLoggedIn, async (req, res) => {
    const logged_user = req.session.passport.user; // OBTENGO EL USER ID DEL USUARIO LOGEADO
    const { id } = req.params;    
    await pool.query('UPDATE llamados SET clave_roja = 1, clave_roja_user_id = ? WHERE id = ?', [logged_user, id]);    
    req.flash('success', 'Clave Roja registrada correctamente.');
    res.redirect('/llamados');
});

// Ruta para editar un llamado
router.get('/edit/:id', isLoggedIn, async (req, res) => {
    const { id } = req.params;
    const llamado = await pool.query('SELECT * FROM llamados WHERE id = ?', [id]);
    res.render('llamados/edit', {llamado: llamado[0]});
});
// Ruta para registrar datos editados de un llamado
router.post('/edit/:id', isLoggedIn , async (req, res) => {
    const { id } = req.params;
    const { telefono, direccion, motivo } = req.body;
    const llamado_modificado = {
        telefono,
        direccion,
        motivo
    };
    await pool.query('UPDATE llamados SET ? WHERE id = ?', [llamado_modificado, id]);
    req.flash('success', 'Datos actualizados correctamente.');
    res.redirect('/llamados');
});

// Para Desarrollo SOLO
// Ruta para Buscar Medico
router.get('/medico', async (req, res) => {
    //res.send('Buscar médico');
    res.render('llamados/medico', { api });
});

module.exports = router;