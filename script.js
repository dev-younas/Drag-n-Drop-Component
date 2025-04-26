// script.js with added preview functionality
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const dropArea = document.getElementById('drop-area');
    const fileInput = document.getElementById('file-input');
    const errorMessage = document.getElementById('error-message');
    const progressWrapper = document.getElementById('progress-wrapper');
    const progressBar = document.getElementById('progress');
    const progressText = document.getElementById('progress-text');
    const gallery = document.getElementById('gallery');
    const clearAllBtn = document.getElementById('clear-all');
    
    // Create preview container and add to DOM
    const previewContainer = document.createElement('div');
    previewContainer.id = 'preview-container';
    previewContainer.className = 'preview-container hidden';
    document.querySelector('.upload-container').appendChild(previewContainer);

    // Acceptable MIME types
    const acceptedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    
    // Array to store uploaded images
    let uploadedImages = [];
    
    // Currently previewing files (before upload completion)
    let previewingFiles = [];
    
    // Load images from localStorage
    function loadImagesFromStorage() {
        const savedImages = localStorage.getItem('uploadedImages');
        if (savedImages) {
            uploadedImages = JSON.parse(savedImages);
            renderGallery();
            updateClearAllButton();
        }
    }
    
    // Save images to localStorage
    function saveImagesToStorage() {
        localStorage.setItem('uploadedImages', JSON.stringify(uploadedImages));
        updateClearAllButton();
    }
    
    // Update Clear All button visibility
    function updateClearAllButton() {
        if (uploadedImages.length > 0) {
            clearAllBtn.classList.remove('hidden');
        } else {
            clearAllBtn.classList.add('hidden');
        }
    }

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when dragging over it
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    dropArea.addEventListener('drop', handleDrop, false);

    // Handle selected files from input
    fileInput.addEventListener('change', handleFiles, false);

    // Clear all images
    clearAllBtn.addEventListener('click', clearAllImages);

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function highlight() {
        dropArea.classList.add('highlight');
    }

    function unhighlight() {
        dropArea.classList.remove('highlight');
    }

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles({ target: { files } });
    }

    function handleFiles(e) {
        const files = Array.from(e.target.files);
        
        // Check if files are valid
        const validFiles = files.filter(file => acceptedTypes.includes(file.type));
        
        if (validFiles.length < files.length) {
            showError();
        }
        
        if (validFiles.length > 0) {
            // Clear previous previews
            clearPreviews();
            
            // Show previews for all valid files
            previewFiles(validFiles);
            
            // Process each file for upload
            validFiles.forEach(processFile);
        }
        
        // Reset file input
        fileInput.value = '';
    }

    function showError() {
        errorMessage.style.display = 'block';
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 3000);
    }

    function clearPreviews() {
        previewContainer.innerHTML = '';
        previewingFiles = [];
        previewContainer.classList.add('hidden');
    }
    
    function previewFiles(files) {
        if (files.length > 0) {
            previewContainer.classList.remove('hidden');
            
            // Create preview header
            const previewHeader = document.createElement('h4');
            previewHeader.textContent = 'Image Preview';
            previewHeader.className = 'preview-header';
            previewContainer.appendChild(previewHeader);
            
            // Create preview grid
            const previewGrid = document.createElement('div');
            previewGrid.className = 'preview-grid';
            previewContainer.appendChild(previewGrid);
            
            // Create preview for each file
            files.forEach(file => {
                const previewId = Date.now() + Math.random().toString(36).substr(2, 9);
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.dataset.previewId = previewId;
                
                // Save reference to current previewing file
                previewingFiles.push({
                    id: previewId,
                    file: file
                });
                
                // Create loading indicator
                const loadingIndicator = document.createElement('div');
                loadingIndicator.className = 'preview-loading';
                loadingIndicator.innerHTML = '<div class="spinner"></div>';
                
                previewItem.appendChild(loadingIndicator);
                previewGrid.appendChild(previewItem);
                
                // Read file and create image preview
                const reader = new FileReader();
                reader.onload = function(e) {
                    // Replace loading indicator with image
                    loadingIndicator.remove();
                    
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.className = 'preview-img';
                    
                    const fileName = document.createElement('div');
                    fileName.className = 'preview-filename';
                    fileName.textContent = file.name.length > 15 ? file.name.substring(0, 12) + '...' : file.name;
                    
                    previewItem.appendChild(img);
                    previewItem.appendChild(fileName);
                };
                reader.readAsDataURL(file);
            });
        }
    }

    function processFile(file) {
        // Create a unique ID for the file
        const fileId = Date.now() + Math.random().toString(36).substr(2, 9);
        
        // Start simulated upload
        startUpload(file, fileId);
    }

    function startUpload(file, fileId) {
        // Show progress bar
        progressWrapper.style.display = 'block';
        progressBar.style.width = '0%';
        progressText.textContent = '0%';
        
        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 10;
            if (progress > 100) progress = 100;
            
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `${Math.round(progress)}%`;
            
            if (progress === 100) {
                clearInterval(interval);
                setTimeout(() => {
                    progressWrapper.style.display = 'none';
                    createImagePreview(file, fileId);
                }, 500);
            }
        }, 200);
    }

    function createImagePreview(file, fileId) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const imageData = {
                id: fileId,
                name: file.name,
                type: file.type,
                size: file.size,
                dataUrl: e.target.result,
                uploadDate: new Date().toISOString()
            };
            
            // Add to uploaded images array
            uploadedImages.push(imageData);
            
            // Save to localStorage
            saveImagesToStorage();
            
            // Re-render gallery
            renderGallery();
            
            // Clear previews after successful upload
            if (previewingFiles.length === uploadedImages.length) {
                setTimeout(() => {
                    clearPreviews();
                }, 1000);
            }
        };
        
        reader.readAsDataURL(file);
    }

    function renderGallery() {
        gallery.innerHTML = '';
        
        uploadedImages.forEach(image => {
            const imageContainer = document.createElement('div');
            imageContainer.className = 'image-container';
            imageContainer.dataset.id = image.id;
            
            const img = document.createElement('img');
            img.src = image.dataUrl;
            img.alt = image.name;
            
            const actions = document.createElement('div');
            actions.className = 'image-actions';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '✕';
            deleteBtn.addEventListener('click', () => deleteImage(image.id));
            
            actions.appendChild(deleteBtn);
            imageContainer.appendChild(img);
            imageContainer.appendChild(actions);
            gallery.appendChild(imageContainer);
        });
    }

    function deleteImage(id) {
        uploadedImages = uploadedImages.filter(image => image.id !== id);
        saveImagesToStorage();
        renderGallery();
    }

    function clearAllImages() {
        if (confirm('Are you sure you want to remove all images?')) {
            uploadedImages = [];
            localStorage.removeItem('uploadedImages');
            renderGallery();
            updateClearAllButton();
        }
    }

    // Initialize
    loadImagesFromStorage();
});