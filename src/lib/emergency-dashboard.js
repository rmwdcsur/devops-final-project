const { api } = require('../keys');

async function postForItems(endpoint, body) {
    const response = await fetch(`${api.ip}${endpoint}`, {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
            'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
        throw new Error(`Medical API request failed with HTTP ${response.status}`);
    }

    const requestResult = await response.json();
    if (!requestResult.result || !Array.isArray(requestResult.result.items)) {
        throw new Error('Medical API returned an invalid items response');
    }
    return requestResult.result.items;
}

async function getEmergencyDashboardStats() {
    try {
        const currentCare = await postForItems(
            '/BS.Med.Web/api/services/MedApp/EmergencyService/GetCurrentCareInstances',
            { Ip: '192.168.0.128', UserId: 1 }
        );
        const waitingPatients = currentCare.filter((patient) => patient.status.id === 1).length;
        const now = new Date();
        const dateString = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
        const todayStart = `${dateString} 00:00:00`;
        const todayEnd = `${dateString} 23:59:59`;
        const closedToday = await getClosedEmergencies(todayStart, todayEnd);

        const yesterdayStart = new Date(dateString);
        yesterdayStart.setDate(yesterdayStart.getDate() - 1);
        yesterdayStart.setHours(yesterdayStart.getHours() - 3);
        const yesterdayEnd = new Date(yesterdayStart);
        yesterdayEnd.setHours(yesterdayEnd.getHours() + 23);
        yesterdayEnd.setMinutes(59);
        const closedYesterday = await getClosedEmergencies(yesterdayStart, yesterdayEnd);
        const polyInstances = await postForItems(
            '/BS.Med.Web/api/services/MedApp/EmergencyService/GetPolyCareInstances',
            {
                Begin: todayStart,
                End: todayEnd,
                Ip: '192.168.0.128',
                IsDesentralized: false,
                UserId: 1
            }
        );

        return {
            emergencyStatsUnavailable: false,
            pacientes_curso: currentCare.length - waitingPatients,
            cant_pacientes_espera: waitingPatients,
            consultas_cerradas: closedToday,
            consultas_cerradas_ayer: closedYesterday,
            cant_polys: polyInstances.length
        };
    } catch (error) {
        console.error('Emergency dashboard data is unavailable:', error.message);
        return { emergencyStatsUnavailable: true };
    }
}

async function getClosedEmergencies(from, to) {
    const items = await postForItems(
        '/BS.Med.Web/api/services/MedApp/EmergencyService/GetEmergencyHistoryCareInstances',
        {
            Begin: from,
            End: to,
            Ip: '192.168.0.128',
            UserId: 1
        }
    );
    return items.length;
}

module.exports = { getEmergencyDashboardStats };
