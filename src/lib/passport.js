const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const pool = require('../database');
const helpers = require('./helpers');

passport.use('local.signin', new LocalStrategy({
    usernameField: 'username',
    passwordField: 'password',
    passReqToCallback: true
}, async (req, username, password, done) => {
    const rows = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length > 0) {
        const user = rows[0];
        const validPassword = await helpers.matchPassword(password, user.password);
        if (validPassword) {
            //req.flash('success', 'Bienvenido ' + user.username + '!');        
            done(null, user, req.flash('success', 'Bienvenido!'));             
        } else {
            done(null, false, req.flash('message', 'Contraseña incorrecta!'));
        }
    } else {
        return done(null, false, req.flash('message', 'Usuario no registrado!'));
    }
}));


passport.use('local.signup', new LocalStrategy({
    usernameField: 'username',
    passwordField: 'password',
    passReqToCallback: true
}, async (req, username, password, done) => {
    const { fullname } = req.body;
    const nuevo_usuario = {
        username,
        password,
        fullname
    };
    nuevo_usuario.password = await helpers.encryptPassword(password);
    try {
        const result = await pool.query('INSERT INTO users SET ?', [nuevo_usuario]);
        nuevo_usuario.id = result.insertId;        
        return done(null, nuevo_usuario);
    } catch (err) {
        if(err.code === "ER_DUP_ENTRY"){
            req.flash('message', username + " ya existe! Elija otro nombre de usuario.");
        }
        return done(null, null);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    const rows = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    done(null, rows[0]);
});