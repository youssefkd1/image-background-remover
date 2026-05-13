import { removeBackground } from '@imgly/background-removal'
import { useState } from 'react'

const App = () => {
  const [originalImage, setOriginalImage] = useState(null)
  const [resultImage, setResultImage] = useState(null)
  const [isloading, setIsLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const processImage = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB limit. Please choose a smaller image.')
      return;
    }

    if (originalImage) URL.revokeObjectURL(originalImage)
    if (resultImage) URL.revokeObjectURL(resultImage)


    setResultImage(null)
    setIsLoading(true)

    const originalUrl = URL.createObjectURL(file)
    setOriginalImage(originalUrl)

    try{
      const resultBlob = await removeBackground(file)
      const resultUrl = URL.createObjectURL(resultBlob)
      setResultImage(resultUrl)
    } 
    catch (error) {
      console.error('Error processing image:', error)
      alert('Failed to remove background. Please try again.')
    } 
    finally {
      setIsLoading(false)
    }
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0]
    processImage(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    processImage(file)
  }

  

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-black text-gray-200 px-4 py-6">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold">Background Remover</h1>
          <p className="text-gray-400 max-w-xl text-sm sm:text-base mx-auto">
            Upload an image and remove the background in seconds.
          </p>
        </header>
        <section className={`border-2 backdrop-blur-sm bg-white/10 rounded-lg p-10 text-center cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-600'}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput').click()}
        >
          <p className='text-lg font-semibold mb-2'>Drag & drop your image here</p>
          <p className='text-gray-400 text-sm mb-2'>or select an image from your device</p>
          <label className="inline-flex items-center justify-center cursor-pointer bg-blue-500 hover:bg-blue-600 text-white py-2 text-sm sm:text-base px-4 rounded-xl transition-colors mt-4">
            Choose File
            <input
            type="file"
            id="fileInput"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
          />
          </label>
        </section>
        {isloading && (
          <>
            <p className="text-center text-gray-400 mt-6 animate-pulse">Processing image...</p>
            <div className="mt-4 flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          </>
        )}
        {(originalImage || resultImage) && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/10 backdrop-blur-sm rounded-lg p-6">
            {originalImage && (
              <div className="flex flex-col items-center mt-6 md:mt-0 bg-white/20 p-4 rounded-lg shadow-lg">
                <h2 className="text-xl font-semibold mb-4">Original Image</h2>
                <img src={originalImage} alt="Original" className="mx-auto object-contain max-h-80 rounded-lg shadow-lg" />
              </div>
            )}
            {resultImage && (
              <div className="flex flex-col items-center mt-6 md:mt-0 bg-white/20 p-4 rounded-lg">
                <h2 className="text-xl font-semibold mb-4">Result Image</h2>
                <img src={resultImage} alt="Result" className="mx-auto object-contain max-h-80 rounded-lg shadow-lg" />
                <a href={resultImage} download="result.png" className="inline-flex items-center justify-center cursor-pointer bg-blue-500 hover:bg-blue-600 text-white py-2 text-sm sm:text-base px-4 rounded-xl transition-colors mt-4">
                  Download Result
                </a>
              </div>
            )}
          </div>
        )}
        <footer className="text-center text-gray-400 text-sm mt-10">
          Built with React & Tailwind CSS - runs 100% in the browser.
        </footer>
      </div>
    </main>
  )
}

export default App