class LeadCapture {
    constructor() {
        this.supabaseUrl = 'https://xgfzopceimrfjbxtpxxx.supabase.co/rest/v1/Leads';
        this.supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnZnpvcGNlaW1yZmpieHRweHh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MTMzNDMsImV4cCI6MjA3MjQ4OTM0M30.R8QQoluvLEbQMUAlslI1dRzFtg_aCYBRNe_H-1xta4Y';
        
        this.form = document.getElementById('leadForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.successMessage = document.getElementById('successMessage');
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupPhoneMask();
    }

    setupEventListeners() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
        
        // Real-time validation
        document.getElementById('nome').addEventListener('input', this.validateName.bind(this));
        document.getElementById('ddd').addEventListener('input', this.validateDDD.bind(this));
        document.getElementById('telefone').addEventListener('input', this.validatePhone.bind(this));
    }

    setupPhoneMask() {
        const dddInput = document.getElementById('ddd');
        const phoneInput = document.getElementById('telefone');

        // DDD mask - only numbers
        dddInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });

        // Phone mask - only numbers with formatting
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            
            // Apply mask: 99999-9999 or 9999-9999
            if (value.length <= 8) {
                value = value.replace(/(\d{4})(\d{0,4})/, '$1-$2');
            } else {
                value = value.replace(/(\d{5})(\d{0,4})/, '$1-$2');
            }
            
            e.target.value = value;
        });
    }

    validateName() {
        const nomeInput = document.getElementById('nome');
        const errorElement = document.getElementById('nomeError');
        
        if (nomeInput.value.trim().length < 2) {
            this.showError(errorElement, 'Nome deve ter pelo menos 2 caracteres');
            return false;
        }
        
        this.hideError(errorElement);
        return true;
    }

    validateDDD() {
        const dddInput = document.getElementById('ddd');
        const errorElement = document.getElementById('telefoneError');
        const ddd = dddInput.value;
        
        const validDDDs = [
            '11', '12', '13', '14', '15', '16', '17', '18', '19', // SP
            '21', '22', '24', // RJ
            '27', '28', // ES
            '31', '32', '33', '34', '35', '37', '38', // MG
            '41', '42', '43', '44', '45', '46', // PR
            '47', '48', '49', // SC
            '51', '53', '54', '55', // RS
            '61', // DF
            '62', '64', // GO
            '63', // TO
            '65', '66', // MT
            '67', // MS
            '68', // AC
            '69', // RO
            '71', '73', '74', '75', '77', // BA
            '79', // SE
            '81', '87', // PE
            '82', // AL
            '83', // PB
            '84', // RN
            '85', '88', // CE
            '86', '89', // PI
            '91', '93', '94', // PA
            '92', '97', // AM
            '95', // RR
            '96', // AP
            '98', '99' // MA
        ];

        if (ddd.length === 2 && !validDDDs.includes(ddd)) {
            this.showError(errorElement, 'DDD inválido');
            return false;
        }

        return true;
    }

    validatePhone() {
        const telefoneInput = document.getElementById('telefone');
        const errorElement = document.getElementById('telefoneError');
        const phone = telefoneInput.value.replace(/\D/g, '');
        
        if (phone.length < 8 || phone.length > 9) {
            this.showError(errorElement, 'Telefone deve ter 8 ou 9 dígitos');
            return false;
        }
        
        this.hideError(errorElement);
        return true;
    }

    showError(element, message) {
        element.textContent = message;
        element.classList.add('show');
    }

    hideError(element) {
        element.textContent = '';
        element.classList.remove('show');
    }

    validateForm() {
        const isNameValid = this.validateName();
        const isDDDValid = this.validateDDD();
        const isPhoneValid = this.validatePhone();
        
        return isNameValid && isDDDValid && isPhoneValid;
    }

    async handleSubmit(e) {
        e.preventDefault();

        if (!this.validateForm()) {
            return;
        }

        const formData = new FormData(e.target);
        const nome = formData.get('nome').trim();
        const ddd = formData.get('ddd');
        const telefone = formData.get('telefone').replace(/\D/g, '');
        
        // Combine DDD + telefone
        const telefoneCompleto = `(${ddd}) ${telefone}`;

        const leadData = {
            nome: nome,
            telefone: telefoneCompleto
        };

        this.setLoading(true);

        try {
            const response = await fetch(this.supabaseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`,
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(leadData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            this.showSuccess();
            this.resetForm();

        } catch (error) {
            console.error('Erro ao enviar dados:', error);
            this.showError(
                document.getElementById('telefoneError'), 
                'Erro ao enviar dados. Tente novamente.'
            );
        } finally {
            this.setLoading(false);
        }
    }

    setLoading(loading) {
        this.submitBtn.disabled = loading;
        
        if (loading) {
            this.submitBtn.classList.add('loading');
        } else {
            this.submitBtn.classList.remove('loading');
        }
    }

    showSuccess() {
        this.form.style.display = 'none';
        this.successMessage.classList.add('show');
        
        // Reset after 3 seconds
        setTimeout(() => {
            this.hideSuccess();
        }, 3000);
    }

    hideSuccess() {
        this.successMessage.classList.remove('show');
        this.form.style.display = 'block';
    }

    resetForm() {
        this.form.reset();
        
        // Clear all error messages
        const errorElements = this.form.querySelectorAll('.error-message');
        errorElements.forEach(element => this.hideError(element));
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LeadCapture();
});

// Additional utility functions for enhanced UX
function formatPhone(value) {
    const cleaned = value.replace(/\D/g, '');
    
    if (cleaned.length <= 8) {
        return cleaned.replace(/(\d{4})(\d{0,4})/, '$1-$2');
    } else {
        return cleaned.replace(/(\d{5})(\d{0,4})/, '$1-$2');
    }
}

function isValidDDD(ddd) {
    const validDDDs = [
        '11', '12', '13', '14', '15', '16', '17', '18', '19', // SP
        '21', '22', '24', // RJ
        '27', '28', // ES
        '31', '32', '33', '34', '35', '37', '38', // MG
        '41', '42', '43', '44', '45', '46', // PR
        '47', '48', '49', // SC
        '51', '53', '54', '55', // RS
        '61', // DF
        '62', '64', // GO
        '63', // TO
        '65', '66', // MT
        '67', // MS
        '68', // AC
        '69', // RO
        '71', '73', '74', '75', '77', // BA
        '79', // SE
        '81', '87', // PE
        '82', // AL
        '83', // PB
        '84', // RN
        '85', '88', // CE
        '86', '89', // PI
        '91', '93', '94', // PA
        '92', '97', // AM
        '95', // RR
        '96', // AP
        '98', '99' // MA
    ];
    
    return validDDDs.includes(ddd);
}