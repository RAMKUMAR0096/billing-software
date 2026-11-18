function toMysqlDate(rawDate) {
    if (!rawDate) return null;
    if (typeof rawDate === 'string' && rawDate.includes('/')) {
        const parts = rawDate.split('/');
        if (parts.length === 3) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
    }
    return rawDate;
}

module.exports = { toMysqlDate };
