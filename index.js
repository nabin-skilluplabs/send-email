import sgMail from '@sendgrid/mail';
import fs from 'fs';
import csv from 'csv-parser';
import dotenv from 'dotenv';

dotenv.config();
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

(async () => {
  try {
    const data = await readCSVData();

    for (const row of data.slice(33, 90)) {
      await sendEmail(row['Client Name'], row['Email'].toLowerCase());
    }
  } catch (err) {
    console.error('Error reading CSV:', err);
  }
})();

async function readCSVData() {
  return new Promise((resolve, reject) => {
    const results = [];

    fs.createReadStream('./data/clients.csv')
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        console.log(results.length);
        resolve(results);
      })
      .on('error', (err) => {
        reject(err);
      });
  });
}

async function sendEmail(firstName, email) {
  console.log(`Sending email to ${firstName} at ${email}`);
  const msg = {
    to: email,
    from: process.env.FROM_EMAIL,
    templateId: 'd-6c72b77657884f8aaf27414c2bab83de',
    dynamicTemplateData: {
      firstName,
    },
  };

  try {
    await sgMail.send(msg);
  } catch (error) {
    console.log(error);
  }
}
