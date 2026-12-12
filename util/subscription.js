
function getRemainingSubscription(endDate)  {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const end = new Date(`${endDate}T00:00:00`);
    const remainingMs = end.getTime() - today.getTime();
    const remainingDays = Math.ceil(
        remainingMs / (1000 * 60 * 60 * 24)
    );

    if (remainingDays < 0) {
        return {
            text: 'منتهية',
            days: remainingDays,
            expired: true
        };
    }

    if (remainingDays === 0) {
        return {
            text: 'تنتهي اليوم',
            days: 0,
            expired: false
        };
    }

    if (remainingDays <= 7) {
        return {
            text: 'قربت تنتهي',
            days: remainingDays,
            expired: false
        };
    }

    return {
        text: 'سارية',
        days: remainingDays,
        expired: false
    };
}

module.exports = { getRemainingSubscription };
