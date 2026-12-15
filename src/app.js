const express = require('express');
const morgan = require('morgan');
const exphbs = require('express-handlebars');
const path = require('path');
const flash = require('connect-flash');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const mysql = require('mysql2/promise');
const { api, database } = require('./keys');
const passport = require('passport');

function createApp(options = {}) {
    if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
        throw new Error('SESSION_SECRET must be set in production');
    }

    const app = express();
    require('./lib/passport');

    app.set('port', process.env.PORT || 4000);
    const sessionStore = options.sessionStore || new MySQLStore({}, mysql.createPool(database));
    app.set('views', path.join(__dirname, 'views'));
    app.engine('.hbs', exphbs.engine({
        defaultLayout: 'main',
        layoutsDir: path.join(app.get('views'), 'layouts'),
        partialsDir: path.join(app.get('views'), 'partials'),
        extname: '.hbs',
        helpers: require('./lib/handlebars')
    }));
    app.set('view engine', '.hbs');

    app.get('/health', (req, res) => {
        res.status(200).json({ status: 'ok' });
    });

    app.use(session({
        secret: process.env.SESSION_SECRET || 'development-only-change-me',
        resave: false,
        saveUninitialized: false,
        store: sessionStore
    }));
    app.use(flash());
    app.use(morgan('dev'));
    app.use(express.urlencoded({ extended: false }));
    app.use(express.json());
    app.use(passport.initialize());
    app.use(passport.session());

    if (api.mockDirectoryApi) {
        app.use(
            '/BS.Med.Web/api/services/MedApp',
            require('./routes/mock-directory-api')
        );
    }

    app.use((req, res, next) => {
        app.locals.success = req.flash('success');
        app.locals.message = req.flash('message');
        app.locals.user = req.user;
        next();
    });

    app.use(require('./routes'));
    app.use(require('./routes/authentication'));
    app.use('/llamados', require('./routes/llamados'));
    app.use('/reclamos', require('./routes/reclamos'));
    app.use(express.static(path.join(__dirname, 'public')));

    return app;
}

module.exports = createApp;
