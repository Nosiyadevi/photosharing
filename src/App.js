import React, { useState, useEffect } from 'react';
import { Amplify } from 'aws-amplify';
import { uploadData, list, getUrl, remove } from '@aws-amplify/storage';
import { withAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import './App.css';
import awsExports from './aws-exports';

Amplify.configure(awsExports);

function App() {
  const [images, setImages] = useState([]);

  // Fetch images from S3
  const fetchImages = async () => {
    try {
      const result = await list('', { level: 'public' });
      const filesArray = result.items || [];

      // Only image files
      const imageFiles = filesArray.filter(file =>
        file.key.match(/\.(jpeg|jpg|png|gif)$/i)
      );

      // Get signed URLs
      const signedUrls = await Promise.all(
        imageFiles.map(async (file, index) => {
          const urlObj = await getUrl({ path: file.key, level: 'public' });
          return { s3Key: file.key, url: urlObj.url, reactKey: file.key + '-' + index };
        })
      );

      setImages(signedUrls);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };

  // Upload an image
  const uploadFile = async () => {
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];

    if (!file) {
      alert('Please select a file to upload.');
      return;
    }

    try {
      await uploadData({
        key: file.name, // no "public/" prefix here
        data: file,
        options: { accessLevel: 'public', contentType: file.type }
      });

      fileInput.value = '';      // reset input
      await fetchImages();       // refresh gallery
      alert('File uploaded successfully!');
    } catch (err) {
      console.error('Error uploading file:', err);
    }
  };

  // Remove an image
  const removeFile = async (s3Key) => {
    try {
      await remove({ key: s3Key, level: 'public' });
      await fetchImages();
      alert('File removed successfully!');
    } catch (err) {
      console.error('Error removing file:', err);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Photo Sharing App</h1>
        <div>
          <input type="file" id="file-input" />
          <button onClick={uploadFile}>Upload Photo</button>
        </div>
      </header>

      <section className="image-gallery">
        <h2>Your Photos</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
          {images.map(img => (
            <div key={img.reactKey} style={{ position: 'relative' }}>
              {/* Open image in new tab */}
              <a href={img.url} target="_blank" rel="noopener noreferrer">
                <img
                  src={img.url}
                  alt={img.s3Key}
                  style={{
                    width: '200px',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  }}
                />
              </a>

              {/* Remove button */}
              <button
                onClick={() => removeFile(img.s3Key)}
                style={{
                  position: 'absolute',
                  top: '5px',
                  right: '5px',
                  backgroundColor: 'red',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  cursor: 'pointer',
                }}
              >
                X
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default withAuthenticator(App);
