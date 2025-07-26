
// Smooth scrolling for navigation links
document.querySelectorAll('.nav-link').forEach(link => {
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

// Component selection for Gemini editing
let selectedComponent = null;

document.querySelectorAll('[data-component]').forEach(component => {
    component.addEventListener('click', function(e) {
        e.stopPropagation();
        
        // Remove previous selection
        if (selectedComponent) {
            selectedComponent.classList.remove('selected-component');
        }
        
        // Add selection to current component
        this.classList.add('selected-component');
        selectedComponent = this;
        
        // Show edit options
        showEditOptions(this);
    });
});

// Remove selection when clicking outside
document.addEventListener('click', function() {
    if (selectedComponent) {
        selectedComponent.classList.remove('selected-component');
        selectedComponent = null;
        hideEditOptions();
    }
});

function showEditOptions(component) {
    // Remove existing edit panel
    const existingPanel = document.querySelector('.edit-panel');
    if (existingPanel) {
        existingPanel.remove();
    }
    
    // Create edit panel
    const editPanel = document.createElement('div');
    editPanel.className = 'edit-panel';
    editPanel.innerHTML = `
        <div class="edit-panel-content">
            <h3>Edit Component</h3>
            <textarea id="edit-instructions" placeholder="Describe how you want to modify this component..."></textarea>
            <div class="edit-buttons">
                <button onclick="applyGeminiEdit()">Apply Changes</button>
                <button onclick="hideEditOptions()">Cancel</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(editPanel);
}

function hideEditOptions() {
    const editPanel = document.querySelector('.edit-panel');
    if (editPanel) {
        editPanel.remove();
    }
}

async function applyGeminiEdit() {
    const instructions = document.getElementById('edit-instructions').value;
    if (!instructions || !selectedComponent) return;
    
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
            selectedComponent.outerHTML = result.modified_html;
            hideEditOptions();
            
            // Show success message
            showNotification('Component updated successfully!', 'success');
        } else {
            showNotification('Failed to update component: ' + result.error, 'error');
        }
    } catch (error) {
        showNotification('Error updating component: ' + error.message, 'error');
    }
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add CSS for edit functionality
const editStyles = `
.selected-component {
    outline: 3px solid #00d4ff !important;
    outline-offset: 2px;
    position: relative;
}

.edit-panel {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    padding: 2rem;
    border-radius: 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    z-index: 1000;
    min-width: 400px;
}

.edit-panel-content h3 {
    margin-bottom: 1rem;
    color: #333;
}

.edit-panel textarea {
    width: 100%;
    height: 100px;
    margin-bottom: 1rem;
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 5px;
    resize: vertical;
}

.edit-buttons {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
}

.edit-buttons button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-weight: 500;
}

.edit-buttons button:first-child {
    background: #00d4ff;
    color: white;
}

.edit-buttons button:last-child {
    background: #6b7280;
    color: white;
}

.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 2rem;
    border-radius: 5px;
    color: white;
    font-weight: 500;
    z-index: 1001;
}

.notification.success {
    background: #10b981;
}

.notification.error {
    background: #ef4444;
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = editStyles;
document.head.appendChild(styleSheet);
