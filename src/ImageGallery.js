import React, { useEffect, useState } from 'react';
import { Storage } from 'aws-amplify';

function ImageGallery() {
  const [images, setImages] = useState([]);

  useEffect(() => {
    async function fetchImages() {
      try {
        // List all images in the 'public' folder
        const result = await Storage.list('', { level: 'public' });
        const urls = await Promise.all(
          result.map(async (file) => {
            const signedUrl = await Storage.get(file.key, { level: 'public' });
            return signedUrl;
          })
        );
        setImages(urls);
      } catch (error) {
        console.error('Error fetching images:', error);
      }
    }
    fetchImages();
  }, []);

  return (
    <div>
      <h2>Uploaded Images</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {images.map((url, index) => (
          <img key={index} src={url} alt={`Uploaded ${index}`} style={{ width: '200px', height: '200px', objectFit: 'cover' }} />
        ))}
      </div>
    </div>
  );
}

export default ImageGallery;
