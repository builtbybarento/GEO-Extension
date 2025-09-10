
document.addEventListener('DOMContentLoaded', function() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');
    const scoreText = document.getElementById('scoreText');
    const scoreCircle = document.getElementById('scoreCircle');
    const checksList = document.getElementById('checksList');
    
    analyzeBtn.addEventListener('click', analyzePage);
    
    async function analyzePage() {
        showLoading();
        
        try {
            // Get current tab
            const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
            
            // Execute content script to analyze page
            const results = await chrome.scripting.executeScript({
                target: {tabId: tab.id},
                function: analyzePageContent
            });
            
            const analysis = results[0].result;
            displayResults(analysis);
        } catch (error) {
            console.error('Error analyzing page:', error);
            showError('Failed to analyze page');
        }
    }
    
    function showLoading() {
        analyzeBtn.style.display = 'none';
        loading.style.display = 'block';
        results.style.display = 'none';
    }
    
    function showError(message) {
        loading.style.display = 'none';
        analyzeBtn.style.display = 'block';
        // Could add error display here
        alert(message);
    }
    
    function displayResults(analysis) {
        loading.style.display = 'none';
        results.style.display = 'block';
        
        // Calculate overall score
        const score = calculateOverallScore(analysis.checks);
        scoreText.textContent = score;
        
        // Update score circle
        const scoreDeg = (score / 100) * 360;
        scoreCircle.style.setProperty('--score-deg', `${scoreDeg}deg`);
        
        // Display checks
        checksList.innerHTML = '';
        analysis.checks.forEach(check => {
            const checkElement = createCheckElement(check);
            checksList.appendChild(checkElement);
        });
    }
    
    function calculateOverallScore(checks) {
        const weights = {
            'high': 3,
            'medium': 2,
            'low': 1
        };
        
        let totalWeight = 0;
        let passedWeight = 0;
        
        checks.forEach(check => {
            const weight = weights[check.priority] || 1;
            totalWeight += weight;
            if (check.status === 'pass') {
                passedWeight += weight;
            } else if (check.status === 'warning') {
                passedWeight += weight * 0.5;
            }
        });
        
        return Math.round((passedWeight / totalWeight) * 100);
    }
    
    function createCheckElement(check) {
        const div = document.createElement('div');
        div.className = 'check-item';
        
        const icon = document.createElement('div');
        icon.className = `check-icon check-${check.status}`;
        
        switch(check.status) {
            case 'pass':
                icon.textContent = '✓';
                break;
            case 'fail':
                icon.textContent = '✗';
                break;
            case 'warning':
                icon.textContent = '!';
                break;
        }
        
        const text = document.createElement('span');
        text.textContent = check.name;
        
        div.appendChild(icon);
        div.appendChild(text);
        
        return div;
    }
});

//This function runs in the context of the webpage
function analyzePageContent() {
    // Define all check functions first
    function checkStructuredData() {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        return scripts.length > 0 ? 'pass' : 'fail';
    }

    function checkHeadingStructure() {
        const h1s = document.querySelectorAll('h1');
        const h2s = document.querySelectorAll('h2');
        
        if (h1s.length === 1 && h2s.length >= 2) return 'pass';
        if (h1s.length === 1 && h2s.length >= 1) return 'warning';
        return 'fail';
    }

    function checkMetaDescription() {
        const meta = document.querySelector('meta[name="description"]');
        if (!meta) return 'fail';
        
        const content = meta.content;
        if (content.length >= 120 && content.length <= 160) return 'pass';
        if (content.length >= 50) return 'warning';
        return 'fail';
    }

    function checkAnswerFormat() {
        const text = document.body.innerText.toLowerCase();
        const patterns = [
            /what is/g,
            /how to/g,
            /why does/g,
            /when should/g,
            /where can/g,
            /who is/g
        ];
        
        const matches = patterns.reduce((count, pattern) => {
            return count + (text.match(pattern) || []).length;
        }, 0);
        
        if (matches >= 3) return 'pass';
        if (matches >= 1) return 'warning';
        return 'fail';
    }

    function checkFAQSections() {
        const faqSelectors = [
            '[class*="faq"]',
            '[id*="faq"]',
            'dt, dd',
            '[class*="question"]',
            '[class*="answer"]'
        ];
        
        for (let selector of faqSelectors) {
            if (document.querySelector(selector)) return 'pass';
        }
        
        return 'fail';
    }

    function checkCitationReady() {
        const hasStats = /\d+%|\d+\.\d+%|statistics|study|research|according to/i.test(document.body.innerText);
        const hasLinks = document.querySelectorAll('a[href^="http"]').length > 3;
        const hasSources = /source:|reference:|via |according to/i.test(document.body.innerText);
        
        if (hasStats && hasLinks && hasSources) return 'pass';
        if (hasStats || (hasLinks && hasSources)) return 'warning';
        return 'fail';
    }

    function checkTopicAuthority() {
        const title = document.title.toLowerCase();
        const h1 = document.querySelector('h1')?.textContent.toLowerCase() || '';
        const meta = document.querySelector('meta[name="description"]')?.content.toLowerCase() || '';
        
        // Check for clear topic focus
        const allText = (title + ' ' + h1 + ' ' + meta).split(/\s+/);
        const wordFreq = {};
        allText.forEach(word => {
            if (word.length > 3) {
                wordFreq[word] = (wordFreq[word] || 0) + 1;
            }
        });
        
        const maxFreq = Math.max(...Object.values(wordFreq));
        if (maxFreq >= 3) return 'pass';
        if (maxFreq >= 2) return 'warning';
        return 'fail';
    }

    function checkScannableContent() {
        const paragraphs = document.querySelectorAll('p');
        const lists = document.querySelectorAll('ul, ol');
        const boldText = document.querySelectorAll('strong, b');
        
        const avgParagraphLength = Array.from(paragraphs).reduce((sum, p) => {
            return sum + p.textContent.length;
        }, 0) / paragraphs.length || 0;
        
        if (lists.length >= 2 && boldText.length >= 3 && avgParagraphLength < 500) return 'pass';
        if (lists.length >= 1 && avgParagraphLength < 800) return 'warning';
        return 'fail';
    }

    function checkContactInfo() {
        const contactSelectors = [
            '[href^="mailto:"]',
            '[class*="contact"]',
            '[class*="about"]',
            '[href*="contact"]',
            '[href*="about"]'
        ];
        
        for (let selector of contactSelectors) {
            if (document.querySelector(selector)) return 'pass';
        }
        
        return 'fail';
    }

    function checkPublicationDate() {
        const dateSelectors = [
            '[datetime]',
            '.published',
            '.date',
            '[class*="date"]',
            'time'
        ];
        
        for (let selector of dateSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                const dateText = element.textContent || element.getAttribute('datetime') || '';
                const date = new Date(dateText);
                const monthsOld = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24 * 30);
                
                if (monthsOld <= 12) return 'pass';
                if (monthsOld <= 24) return 'warning';
                return 'fail';
            }
        }
        
        return 'fail';
    }

    // Now run the checks
    const checks = [
        {
            name: 'Structured Data Present',
            priority: 'high',
            status: checkStructuredData()
        },
        {
            name: 'Clear Headings Structure',
            priority: 'high',
            status: checkHeadingStructure()
        },
        {
            name: 'Meta Description',
            priority: 'medium',
            status: checkMetaDescription()
        },
        {
            name: 'Answer-Format Content',
            priority: 'high',
            status: checkAnswerFormat()
        },
        {
            name: 'FAQ or Q&A Sections',
            priority: 'medium',
            status: checkFAQSections()
        },
        {
            name: 'Citation-Ready Content',
            priority: 'medium',
            status: checkCitationReady()
        },
        {
            name: 'Clear Topic Authority',
            priority: 'high',
            status: checkTopicAuthority()
        },
        {
            name: 'Scannable Content',
            priority: 'medium',
            status: checkScannableContent()
        },
        {
            name: 'Contact/About Information',
            priority: 'low',
            status: checkContactInfo()
        },
        {
            name: 'Recent Publication Date',
            priority: 'low',
            status: checkPublicationDate()
        }
    ];
    console.log({checks})
    return { checks };
}