




document.addEventListener('DOMContentLoaded', function() {
    // Menu toggle pour mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }
    
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => {
        link.addEventListener('click', function() {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    });
});



function showNotification(message, type = 'success') {
   
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
  
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
  
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}




const Validators = {
   
    email: function(email) {
        const re = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        return re.test(email);
    },
    

    phone: function(phone) {
        const re = /^(?:(?:\+|00)212|0)?[5-7][0-9]{8}$/;
        return re.test(phone.replace(/\s/g, ''));
    },
    
  
    name: function(name) {
        return name && name.trim().length >= 2;
    },
    
    message: function(message) {
        const len = message.trim().length;
        return len >= 10 && len <= 1000;
    }
};




function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`${fieldId}Error`);
    if (field) field.classList.remove('error');
    if (errorSpan) errorSpan.textContent = '';
}

function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`${fieldId}Error`);
    if (field) field.classList.add('error');
    if (errorSpan) errorSpan.textContent = message;
}


async function sendToServer(endpoint, data) {
  
    return new Promise((resolve) => {
        setTimeout(() => {
           
            const storedData = JSON.parse(localStorage.getItem(endpoint) || '[]');
            const newEntry = {
                id: Date.now(),
                ...data,
                date: new Date().toISOString()
            };
            storedData.push(newEntry);
            localStorage.setItem(endpoint, JSON.stringify(storedData));
            resolve({ success: true, id: newEntry.id });
        }, 1500);
    });
}




function setButtonLoading(button, isLoading, originalText = null) {
    if (isLoading) {
        button.dataset.originalText = button.textContent;
        button.textContent = 'Chargement...';
        button.disabled = true;
        button.classList.add('loading');
    } else {
        button.textContent = button.dataset.originalText || (originalText || 'Envoyer');
        button.disabled = false;
        button.classList.remove('loading');
    }
}




function smoothScrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}


window.showNotification = showNotification;
window.Validators = Validators;
window.clearFieldError = clearFieldError;
window.showFieldError = showFieldError;
window.sendToServer = sendToServer;
window.setButtonLoading = setButtonLoading;
window.smoothScrollTo = smoothScrollTo;