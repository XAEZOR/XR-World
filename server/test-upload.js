import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

cloudinary.config({
  cloud_name: 'dv4ykvlb6',
  api_key: '177374188693799',
  api_secret: 'GpNi81_KNXQTnE-jHZ-vzCUPvEU',
  secure: true,
});

const run = async () => {
  try {
    fs.writeFileSync('test.mp4', 'dummy content');
    const res = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_large('test.mp4', {
        resource_type: 'video',
        folder: 'test',
        chunk_size: 6000000,
      }, (error, result) => {
        if (error) reject(error);
        else resolve(result);
      });
    });
    console.log('Success:', res.secure_url);
  } catch (err) {
    console.error('Error:', err);
  }
};

run();
