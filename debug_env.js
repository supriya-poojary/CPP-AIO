require('dotenv').config();
console.log('Keys in process.env:', Object.keys(process.env).filter(k => k.includes('DB') || k.includes('DATABASE')));
if (process.env.DATABASE_URL) {
    console.log('DATABASE_URL is set.');
    // Check if password is in it
    console.log('Has password:', process.env.DATABASE_URL.includes(':') && process.env.DATABASE_URL.split(':').length > 2);
    // Check SSL mode
    console.log('SSL mode in URL:', process.env.DATABASE_URL.includes('sslmode'));
} else {
    console.log('DATABASE_URL is NOT set.');
}
