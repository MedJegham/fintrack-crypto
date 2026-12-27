// Vrai si la valeur est un texte qui contient autre chose que des espaces
const isNotEmpty = (value) => typeof value === 'string' && value.trim().length > 0;

module.exports = { isNotEmpty };
