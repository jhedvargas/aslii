class FeedbackSystem {
    constructor() {
        this.form = document.getElementById('feedbackForm');
        this.successMessage = document.getElementById('successMessage');
        this.statsSection = document.getElementById('statsSection');
        this.submitBtn = document.getElementById('submitBtn');
        this.newFeedbackBtn = document.getElementById('newFeedbackBtn');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.statsContent = document.getElementById('statsContent');
        
        this.feedbacks = JSON.parse(localStorage.getItem('feedbacks')) || [];
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.newFeedbackBtn.addEventListener('click', () => this.resetForm());
        this.updateStats();
    }

    handleSubmit(e) {
        e.preventDefault();
        
        // Show loading
        this.submitBtn.disabled = true;
        this.loadingSpinner.style.display = 'inline-block';
        this.submitBtn.querySelector('.btn-text').textContent = 'Submitting...';

        // Simulate API call
        setTimeout(() => {
            const formData = new FormData(this.form);
            const feedback = {
                id: Date.now(),
                rating: parseInt(formData.get('rating')) || 0,
                name: formData.get('name') || 'Anonymous',
                email: formData.get('email') || '',
                categories: Array.from(formData.getAll('category')),
                comments: formData.get('comments') || '',
                timestamp: new Date().toISOString()
            };

            this.feedbacks.push(feedback);
            this.saveFeedbacks();
            
            this.showSuccess();
            this.updateStats();
            
            // Reset loading state
            this.submitBtn.disabled = false;
            this.loadingSpinner.style.display = 'none';
            this.submitBtn.querySelector('.btn-text').textContent = 'Submit Feedback';
        }, 1500);
    }

    showSuccess() {
        this.form.classList.add('hidden');
        this.successMessage.classList.remove('hidden');
        this.statsSection.classList.remove('hidden');
    }

    resetForm() {
        this.form.reset();
        this.form.classList.remove('hidden');
        this.successMessage.classList.add('hidden');
    }

    saveFeedbacks() {
        localStorage.setItem('feedbacks', JSON.stringify(this.feedbacks));
    }

    updateStats() {
        if (this.feedbacks.length === 0) {
            this.statsContent.innerHTML = '<p>No feedback yet!</p>';
            return;
        }

        const totalFeedbacks = this.feedbacks.length;
        const avgRating = (this.feedbacks.reduce((sum, fb) => sum + fb.rating, 0) / totalFeedbacks).toFixed(1);
        
        const ratingCounts = {};
        this.feedbacks.forEach(fb => {
            ratingCounts[fb.rating] = (ratingCounts[fb.rating] || 0) + 1;
        });

        const topCategories = this.getTopCategories();

        this.statsContent.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-number">${totalFeedbacks}</div>
                    <div class="stat-label">Total Feedbacks</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${avgRating}/5</div>
                    <div class="stat-label">Average Rating</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">${topCategories[0]?.count || 0}</div>
                    <div class="stat-label">Top Category</div>
                    <p style="font-size: 0.9em; color: #4facfe; margin-top: 5px;">
                        ${topCategories[0]?.name || 'N/A'}
                    </p>
                </div>
            </div>
            
            <div style="margin-top: 30px;">
                <h4>Rating Distribution:</h4>
                <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
                    ${[5,4,3,2,1].map(rating => `
                        <div style="text-align: center;">
                            <div style="font-size: 1.5em; margin-bottom: 5px;">${'★'.repeat(rating)}</div>
                            <div style="font-weight: 600;">${ratingCounts[rating] || 0}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    getTopCategories() {
        const categoryCounts = {};
        this.feedbacks.forEach(fb => {
            fb.categories.forEach(cat => {
                categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
            });
        });

        return Object.entries(categoryCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([name, count]) => ({ name, count }));
    }
}

// Initialize the feedback system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FeedbackSystem();
});