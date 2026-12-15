const express = require('express');
const { serializeUser } = require('passport');
const router = express.Router();
const passport = require('passport');
const { isLoggedIn } = require('../lib/auth');

// Ruta para Registrar Nuevo Usuario
router.get('/signup', (req, res) => {
    res.render('auth/signup');
});

// Ruta para enviar datos del Nuevo Usuario
router.post('/signup', passport.authenticate('local.signup', {
    successRedirect: '/llamados',
    failureRedirect: '/signup',
    failureFlash: true
}));

// Ruta para autenticar Usuario
router.get('/signin', (req, res) => {    
    res.render('auth/signin');
});

// Ruta para enviar datos de ingreso
/* router.post('/signin', (req, res, next) => {
    passport.authenticate('local.signin', {
        successRedirect: '/llamados',
        failureRedirect: '/signin',
        failureFlash: true
    })(req, res, next);
}); */

router.post('/signin', passport.authenticate('local.signin', {
      successRedirect: '/llamados',
      failureRedirect: '/signin',
      failureFlash: true    
})); 

// Ruta para eliminar session
router.get('/logout', (req, res, next) => {
    req.logOut(function(err) {
        if (err) { return next(err); }
        res.redirect('/signin');
    });    
});

// PRUEBA
/* router.get('/profile', isLoggedIn, (req, res) => {
    req.flash('success','Bienvenido usuario xxx!');
    let success = req.flash('success');
    res.render('llamados/listar', { success} );
}); */

module.exports = router;
