// script.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 2. Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 10, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)';
        } else {
            navbar.style.background = 'rgba(10, 10, 10, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // 3. Checkout Modal Logic
    const JOD_RATE = 0.709; // Approx 1 USD = 0.71 JOD
    const checkoutModal = document.getElementById('checkoutModal');
    const closeModalBtn = document.getElementById('closeModal');
    const getStartedBtns = document.querySelectorAll('.get-started-btn');

    // Elements to update inside modal
    const selectedPlanEl = document.getElementById('selectedPlan');
    const usdPriceEl = document.getElementById('usdPrice');
    const jodPriceEl = document.getElementById('jodPrice');

    let currentUsdPrice = 0;
    let finalUsdPrice = 0;
    let appliedAffiliateCode = '';

    // Open Modal and populate data
    getStartedBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const planName = btn.getAttribute('data-plan');
            const planPrice = parseFloat(btn.getAttribute('data-price'));

            selectedPlanEl.textContent = `${planName} Coaching`;
            usdPriceEl.textContent = `$${planPrice}`;

            currentUsdPrice = planPrice;
            finalUsdPrice = planPrice;
            appliedAffiliateCode = '';

            const convertedJOD = (planPrice * JOD_RATE).toFixed(2);
            jodPriceEl.textContent = `${convertedJOD} JOD`;

            checkoutModal.classList.add('active');

            // Re-initialize lucide icons inside modal if needed
            if (window.lucide) {
                lucide.createIcons();
            }
        });
    });

    // Close Modal
    closeModalBtn.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.classList.remove('active');
        }
    });

    // 4. Affiliate Code Logic
    const applyBtn = document.getElementById('applyCodeBtn');
    const affiliateInput = document.getElementById('affiliate');
    const affiliateMsg = document.getElementById('affiliateMessage');

    applyBtn.addEventListener('click', () => {
        const code = affiliateInput.value.trim().toUpperCase();
        if (!code) return;

        if (code === 'AHMAD1') {
            affiliateMsg.textContent = '10% discount applied!';
            affiliateMsg.className = 'affiliate-msg success';
            affiliateMsg.style.color = '#25D366'; // Ensuring green text just in case

            finalUsdPrice = currentUsdPrice * 0.9;
            appliedAffiliateCode = code;

            const originalJod = (currentUsdPrice * JOD_RATE).toFixed(2);
            const discountedJod = (finalUsdPrice * JOD_RATE).toFixed(2);

            usdPriceEl.innerHTML = `<del>$${currentUsdPrice}</del> <strong>$${finalUsdPrice.toFixed(2)}</strong>`;
            jodPriceEl.innerHTML = `<del>${originalJod} JOD</del> <strong>${discountedJod} JOD</strong>`;
        } else {
            affiliateMsg.textContent = 'Invalid code';
            affiliateMsg.className = 'affiliate-msg error';
            affiliateMsg.style.color = 'red'; // Ensuring red text

            finalUsdPrice = currentUsdPrice;
            appliedAffiliateCode = '';

            usdPriceEl.innerHTML = `$${currentUsdPrice}`;
            jodPriceEl.innerHTML = `${(currentUsdPrice * JOD_RATE).toFixed(2)} JOD`;
        }
    });

    // 5. Checkout Submit Logic
    const checkoutForm = document.getElementById('checkoutForm');
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = checkoutForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        submitBtn.textContent = 'Processing...';
        submitBtn.disabled = true;

        // Official Formspree AJAX Method
        const data = new FormData(e.target);

        // Append extra transaction details
        data.append('transaction_id', 'TXN-' + Math.floor(Math.random() * 100000000));
        data.append('total_paid', `$${finalUsdPrice.toFixed(2)}`);
        data.append('plan_purchased', document.getElementById('selectedPlan').textContent);
        if (appliedAffiliateCode) {
            data.set('affiliate_code', appliedAffiliateCode); // Enforce the validated code to the payload
        }

        fetch('https://formspree.io/f/xpqovady', {
            method: 'POST',
            body: data,
            headers: {
                'Accept': 'application/json'
            }
        }).then(response => {
            if (response.ok) {
                // Success Handling
                submitBtn.textContent = 'Request Submitted!';
                submitBtn.style.backgroundColor = '#25D366'; // WhatsApp Green

                setTimeout(() => {
                    checkoutModal.classList.remove('active');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    submitBtn.style.backgroundColor = '';
                    checkoutForm.reset();
                    affiliateMsg.textContent = '';
                }, 2000);
            } else {
                response.json().then(data => {
                    console.error('Formspree setup error', data);
                    submitBtn.textContent = 'Error! Check Console';
                    submitBtn.disabled = false;
                });
            }
        }).catch(error => {
            console.error('Error sending confirmation email.', error);
            submitBtn.textContent = 'Error! Try Again.';
            submitBtn.disabled = false;
        });
    });
});
