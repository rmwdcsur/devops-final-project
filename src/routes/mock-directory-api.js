const express = require('express');

const router = express.Router();

const members = [
    {
        id: 900001,
        registrationNumber: '90001',
        firstName: 'Socio',
        secondName: 'Demo',
        firstSurname: 'Ejemplo',
        secondSurname: 'Uno',
        category: 'BPS PASIVOS',
        status: true
    },
    {
        id: 900002,
        registrationNumber: '90002',
        firstName: 'Persona',
        secondName: 'Prueba',
        firstSurname: 'Muestra',
        secondSurname: 'Dos',
        category: 'GENERAL',
        status: true
    },
    {
        id: 900003,
        registrationNumber: '90003',
        firstName: 'Miembro',
        secondName: 'Demo',
        firstSurname: 'Ficticio',
        secondSurname: 'Tres',
        category: 'BPS PASIVOS',
        status: false
    }
];

const doctors = [
    {
        id: 970001,
        firstName: 'Medico',
        secondName: 'Demo',
        firstSurname: 'Ejemplo',
        secondSurname: 'Uno'
    },
    {
        id: 970002,
        firstName: 'Doctora',
        secondName: 'Prueba',
        firstSurname: 'Muestra',
        secondSurname: 'Dos'
    }
];

function paginate(items, body) {
    const start = Number.isSafeInteger(Number(body.LastIndex)) && Number(body.LastIndex) >= 0
        ? Number(body.LastIndex)
        : 0;
    const requestedQuantity = Number(body.ResultQuantity);
    const quantity = Number.isSafeInteger(requestedQuantity) && requestedQuantity > 0
        ? requestedQuantity
        : items.length;

    return items.slice(start, start + quantity);
}

function matchesName(person, criteria) {
    const fullName = [
        person.firstName,
        person.secondName,
        person.firstSurname,
        person.secondSurname
    ].join(' ').toLowerCase();

    return fullName.includes(criteria);
}

router.post('/CheckoutAppService/SearchMembers', (req, res) => {
    const body = req.body || {};
    const criteria = String(body.SearchCriteria || '').trim().toLowerCase();
    const searchByRegistrationNumber = body.SearchByRegistrationNumber === true;
    const matches = members.filter((member) => {
        if (searchByRegistrationNumber) {
            return member.registrationNumber === criteria;
        }
        return matchesName(member, criteria);
    });

    res.json({ result: { members: paginate(matches, body) } });
});

router.post('/MembersService/GetMember', (req, res) => {
    const body = req.body || {};
    const member = members.find((candidate) => candidate.id === Number(body.Id));
    if (!member) {
        return res.status(404).json({ error: 'Synthetic member not found' });
    }

    res.json({
        result: {
            category: member.category,
            status: member.status
        }
    });
});

router.post('/StaffService/SearchDoctors', (req, res) => {
    const body = req.body || {};
    const criteria = String(body.SearchCriteria || '').trim().toLowerCase();
    const matches = doctors.filter((doctor) => matchesName(doctor, criteria));

    res.json({ result: { doctors: paginate(matches, body) } });
});

module.exports = router;
