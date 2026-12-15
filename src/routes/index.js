const express = require('express');
const router = express.Router();
const pool = require('../database');
const { getEmergencyDashboardStats } = require('../lib/emergency-dashboard');
const { isLoggedIn } = require('../lib/auth');

router.get('/', isLoggedIn, async (req, res, next) => {
    try {
        const reclamos = await pool.query('select count(1) as total_reclamos from llamados_reclamos');
        const llamados = await pool.query('SELECT count(1) as total_llamados FROM llamados WHERE YEAR(fecha_llamada) = YEAR(current_date()) AND deleted IS NULL');
        const emergencyStats = await getEmergencyDashboardStats();

        return res.render('layouts/inicio', {
            total_reclamos: reclamos[0].total_reclamos,
            total_llamados: llamados[0].total_llamados,
            ...emergencyStats
        });
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
