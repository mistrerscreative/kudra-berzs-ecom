import { useState, useEffect } from 'react'

interface ImageGalleryProps {
  images: string[]
  productName: string
}

export function ImageGallery({ images: rawImages, productName }: ImageGalleryProps) {
  const images = rawImages.filter((img) => img.trim() !== '')
  const [selectedImage, setSelectedImage] = useState(0)

  // Reset selection when images change (e.g. navigating between products)
  useEffect(() => {
    setSelectedImage(0)
  }, [rawImages])

  return (
    <div className="md:sticky md:top-20 md:h-[calc(100vh-80px)] flex flex-col">
      <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-16 bg-[#EDEAE5] overflow-hidden">
        {images.length > 0 && images[selectedImage] ? (
          <img
            src={images[selectedImage]}
            alt={productName}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <p className="font-serif text-sm text-[#8A8582]">No image available</p>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 p-4 bg-[#F8F7F4]">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`w-20 h-20 bg-[#EDEAE5] overflow-hidden border-2 transition-all duration-300 flex items-center justify-center p-2 ${
                i === selectedImage ? 'border-[#1F1F1F]' : 'border-transparent hover:border-[#8A8582]'
              }`}
            >
              <img src={img} alt={`View ${i + 1}`} className="max-w-full max-h-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
