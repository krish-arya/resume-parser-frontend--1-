
// Smooth scrolling and navigation
document.addEventListener('DOMContentLoaded', function() {
    // Navigation functionality
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section, .hero');
    
    // Smooth scrolling
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Active navigation highlighting
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });
    
    // Navbar background on scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // Mobile navigation toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinksContainer = document.querySelector('.nav-links');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navLinksContainer.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all sections and cards
    document.querySelectorAll('.section, .project-card, .education-card, .timeline-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Skill bars animation
    const skillBars = document.querySelectorAll('.skill-progress');
    const skillObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.width = '85%';
            }
        });
    }, { threshold: 0.5 });
    
    skillBars.forEach(bar => {
        bar.style.width = '0%';
        bar.style.transition = 'width 2s ease';
        skillObserver.observe(bar);
    });
});

// Component editing functionality
let selectedComponent = null;
let editPanel = null;

document.addEventListener('click', function(e) {
    const component = e.target.closest('[data-component]');
    
    if (component) {
        e.stopPropagation();
        selectComponent(component);
    } else {
        deselectComponent();
    }
});

function selectComponent(component) {
    // Remove previous selection
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
    }
    
    // Add selection to current component
    component.classList.add('selected-component');
    selectedComponent = component;
    
    // Show edit panel
    showEditPanel(component);
}

function deselectComponent() {
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
        selectedComponent = null;
    }
    hideEditPanel();
}

function showEditPanel(component) {
    hideEditPanel(); // Remove existing panel
    
    editPanel = document.createElement('div');
    editPanel.className = 'edit-panel';
    editPanel.innerHTML = `
        <div class="edit-panel-content">
            <div class="edit-panel-header">
                <h3>Edit Component</h3>
                <button class="edit-panel-close" onclick="hideEditPanel()">&times;</button>
            </div>
            <div class="edit-panel-body">
                <label for="edit-instructions">Describe your changes:</label>
                <textarea id="edit-instructions" placeholder="e.g., Change the color to blue, make the text larger, add an animation..."></textarea>
                <div class="edit-panel-buttons">
                    <button class="btn-edit-apply" onclick="applyEdit()">Apply Changes</button>
                    <button class="btn-edit-cancel" onclick="hideEditPanel()">Cancel</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(editPanel);
    
    // Focus on textarea
    setTimeout(() => {
        document.getElementById('edit-instructions').focus();
    }, 100);
    
    // Prevent panel from closing when clicking inside
    editPanel.addEventListener('click', function(e) {
        e.stopPropagation();
    });
}

function hideEditPanel() {
    if (editPanel) {
        editPanel.remove();
        editPanel = null;
    }
}

async function applyEdit() {
    const instructions = document.getElementById('edit-instructions').value.trim();
    
    if (!instructions || !selectedComponent) {
        showNotification('Please enter some instructions', 'error');
        return;
    }
    
    // Show loading state
    const applyBtn = document.querySelector('.btn-edit-apply');
    const originalText = applyBtn.textContent;
    applyBtn.textContent = 'Applying...';
    applyBtn.disabled = true;
    
    try {
        const response = await fetch('/modify-component', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                component_html: selectedComponent.outerHTML,
                instructions: instructions,
                component_type: selectedComponent.dataset.component
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Create a temporary container to parse the new HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = result.modified_html;
            const newComponent = tempDiv.firstElementChild;
            
            // Replace the old component with the new one
            selectedComponent.parentNode.replaceChild(newComponent, selectedComponent);
            
            hideEditPanel();
            showNotification('Component updated successfully!', 'success');
        } else {
            showNotification('Failed to update: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Edit error:', error);
        showNotification('Connection error. Please try again.', 'error');
    } finally {
        applyBtn.textContent = originalText;
        applyBtn.disabled = false;
    }
}

function showNotification(message, type) {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Add styles for editing functionality
const editStyles = `
.selected-component {
    outline: 3px solid #00ffff !important;
    outline-offset: 2px;
    position: relative;
    cursor: pointer;
}

.selected-component::before {
    content: 'Click to edit';
    position: absolute;
    top: -30px;
    left: 0;
    background: #00ffff;
    color: #000;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
    z-index: 1000;
}

.edit-panel {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(20px);
    border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    z-index: 10000;
    min-width: 400px;
    max-width: 500px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    animation: editPanelSlideIn 0.3s ease-out;
}

@keyframes editPanelSlideIn {
    from {
        opacity: 0;
        transform: translate(-50%, -60%);
    }
    to {
        opacity: 1;
        transform: translate(-50%, -50%);
    }
}

.edit-panel-content {
    padding: 0;
}

.edit-panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 2rem;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.edit-panel-header h3 {
    margin: 0;
    color: #333;
    font-size: 1.2rem;
    font-weight: 600;
}

.edit-panel-close {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: all 0.2s ease;
}

.edit-panel-close:hover {
    background: rgba(0, 0, 0, 0.1);
    color: #333;
}

.edit-panel-body {
    padding: 1.5rem 2rem 2rem;
}

.edit-panel-body label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
    color: #333;
}

.edit-panel-body textarea {
    width: 100%;
    height: 100px;
    padding: 1rem;
    border: 2px solid #e2e8f0;
    border-radius: 10px;
    font-family: inherit;
    font-size: 0.9rem;
    resize: vertical;
    transition: border-color 0.2s ease;
    background: rgba(255, 255, 255, 0.8);
}

.edit-panel-body textarea:focus {
    outline: none;
    border-color: #3b82f6;
    background: rgba(255, 255, 255, 1);
}

.edit-panel-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 1.5rem;
    justify-content: flex-end;
}

.btn-edit-apply,
.btn-edit-cancel {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.9rem;
}

.btn-edit-apply {
    background: linear-gradient(135deg, #3b82f6, #1d4ed8);
    color: white;
}

.btn-edit-apply:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(59, 130, 246, 0.4);
}

.btn-edit-apply:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-edit-cancel {
    background: #f1f5f9;
    color: #64748b;
}

.btn-edit-cancel:hover {
    background: #e2e8f0;
    color: #475569;
}

.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10001;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    animation: notificationSlideIn 0.3s ease-out;
    max-width: 400px;
}

@keyframes notificationSlideIn {
    from {
        opacity: 0;
        transform: translateX(100%);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.notification-success {
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
}

.notification-error {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    color: white;
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
}

.notification-message {
    font-weight: 500;
}

.notification-close {
    background: none;
    border: none;
    color: inherit;
    font-size: 1.2rem;
    cursor: pointer;
    padding: 0;
    margin-left: 1rem;
    opacity: 0.8;
    transition: opacity 0.2s ease;
}

.notification-close:hover {
    opacity: 1;
}

/* Mobile responsive styles for edit panel */
@media (max-width: 768px) {
    .edit-panel {
        min-width: 90vw;
        max-width: 90vw;
        margin: 0 5vw;
    }
    
    .edit-panel-header,
    .edit-panel-body {
        padding: 1rem;
    }
    
    .edit-panel-buttons {
        flex-direction: column;
    }
    
    .btn-edit-apply,
    .btn-edit-cancel {
        width: 100%;
    }
}
`;

// Inject the styles
const styleSheet = document.createElement('style');
styleSheet.textContent = editStyles;
document.head.appendChild(styleSheet);

// Form submission handler
document.addEventListener('submit', function(e) {
    if (e.target.classList.contains('form')) {
        e.preventDefault();
        showNotification('Thank you for your message! I will get back to you soon.', 'success');
        e.target.reset();
    }
});
