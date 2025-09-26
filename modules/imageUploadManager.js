export class ImageUploadManager {
    constructor(adminSystem) {
        this.adminSystem = adminSystem;
        this.setupImageUpload();
    }

    setupImageUpload() {
        const input = document.getElementById('imagem-servico');
        const preview = document.getElementById('imagem-servico-preview');

        input.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.src = e.target.result;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });

        // Logo upload functionality
        const logoInput = document.getElementById('logo-upload');
        const logoPreviewAdmin = document.getElementById('logo-preview-admin');
        const logoImage = document.getElementById('logo-image');

        logoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const logoData = e.target.result;
                    logoPreviewAdmin.src = logoData;
                    logoPreviewAdmin.style.display = 'block';
                    logoImage.src = logoData;
                    logoImage.style.display = 'block';

                    // Save logo to localStorage
                    localStorage.setItem('barbeariaLogo', logoData);
                };
                reader.readAsDataURL(file);
            }
        });

        // Background upload functionality
        const backgroundInput = document.getElementById('background-upload');
        const backgroundPreviewAdmin = document.getElementById('background-preview-admin');

        backgroundInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const backgroundData = e.target.result;
                    backgroundPreviewAdmin.src = backgroundData;
                    backgroundPreviewAdmin.style.display = 'block';

                    // Apply background to body
                    document.body.style.backgroundImage = `url(${backgroundData})`;
                    document.body.style.backgroundSize = 'cover';
                    document.body.style.backgroundPosition = 'center';
                    document.body.style.backgroundAttachment = 'fixed';

                    // Save background to localStorage
                    localStorage.setItem('barbeariaBackground', backgroundData);
                };
                reader.readAsDataURL(file);
            }
        });

        // Logo expand functionality
        logoPreviewAdmin.addEventListener('click', function() {
            this.classList.toggle('expanded');
        });

        // Close expanded logo when clicking outside
        document.addEventListener('click', function(e) {
            if (logoPreviewAdmin.classList.contains('expanded') && 
                !logoPreviewAdmin.contains(e.target) && 
                !logoInput.contains(e.target)) {
                logoPreviewAdmin.classList.remove('expanded');
            }
        });

        // Load existing logo and background on page load
        const savedLogo = localStorage.getItem('barbeariaLogo');
        if (savedLogo) {
            logoImage.src = savedLogo;
            logoImage.style.display = 'block';
            logoPreviewAdmin.src = savedLogo;
            logoPreviewAdmin.style.display = 'block';
        }

        const savedBackground = localStorage.getItem('barbeariaBackground');
        if (savedBackground) {
            backgroundPreviewAdmin.src = savedBackground;
            backgroundPreviewAdmin.style.display = 'block';
            document.body.style.backgroundImage = `url(${savedBackground})`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center';
            document.body.style.backgroundAttachment = 'fixed';
        }
    }
}