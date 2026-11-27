document.addEventListener("DOMContentLoaded", () => {
    // Initialize Feather Icons
    feather.replace();

    // Sticky Header Scroll Logic
    const header = document.querySelector(".site-header");

    if (header) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 20) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }
        });
    }

    // Optional: If we want to ensure clicking the parent link on desktop doesn't do anything 
    // since we rely on CSS hover for the dropdown. Bootstrap might interfere slightly,
    // so we can prevent default on desktop if needed.
    const dropdownToggles = document.querySelectorAll('.nav-item.dropdown .dropdown-toggle');

    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth >= 992) {
                // Prevent navigation/default Bootstrap action on desktop click
                // since we want hover to be the primary interaction.
                e.preventDefault();
            }
        });
    });

    // New Arrivals Carousel Logic
    const track = document.getElementById('newArrivalsTrack');
    const btnPrev = document.getElementById('newArrivalsPrev');
    const btnNext = document.getElementById('newArrivalsNext');

    if (track && btnPrev && btnNext) {
        let currentIndex = 0;

        const updateCarousel = () => {
            const items = track.querySelectorAll('.carousel-item-custom');
            if (items.length === 0) return;

            const itemWidth = items[0].getBoundingClientRect().width;
            const containerWidth = track.parentElement.getBoundingClientRect().width;

            // Calculate visible items based on current layout
            let visibleItems = 1;
            if (window.innerWidth >= 992) {
                visibleItems = 4;
            } else if (window.innerWidth >= 576) {
                visibleItems = 2;
            }

            const maxIndex = Math.max(0, items.length - visibleItems);

            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;

            track.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
        };

        btnNext.addEventListener('click', () => {
            const items = track.querySelectorAll('.carousel-item-custom');

            let visibleItems = 1;
            if (window.innerWidth >= 992) {
                visibleItems = 4;
            } else if (window.innerWidth >= 576) {
                visibleItems = 2;
            }

            const maxIndex = Math.max(0, items.length - visibleItems);

            if (currentIndex < maxIndex) {
                currentIndex++;
                updateCarousel();
            }
        });

        btnPrev.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            }
        });

        // Update on resize
        window.addEventListener('resize', () => {
            // Reset to beginning on resize to prevent awkward offset bugs
            currentIndex = 0;
            updateCarousel();
        });

        // Initial setup
        updateCarousel();
    }

    // Testimonial Carousel Logic
    const testiTrack = document.getElementById('testimonialTrack');
    const testiPrev = document.getElementById('testiPrev');
    const testiNext = document.getElementById('testiNext');

    if (testiTrack && testiPrev && testiNext) {
        let testIndex = 0;

        const updateTestimonial = () => {
            const items = testiTrack.querySelectorAll('.testimonial-item');
            if (items.length === 0) return;

            const itemWidth = items[0].getBoundingClientRect().width;
            const maxIndex = items.length - 1;

            if (testIndex > maxIndex) testIndex = maxIndex;
            if (testIndex < 0) testIndex = 0;

            testiTrack.style.transform = `translateX(-${testIndex * itemWidth}px)`;
        };

        testiNext.addEventListener('click', () => {
            const items = testiTrack.querySelectorAll('.testimonial-item');
            const maxIndex = items.length - 1;

            if (testIndex < maxIndex) {
                testIndex++;
            } else {
                testIndex = 0; // loop back to start
            }
            updateTestimonial();
        });

        testiPrev.addEventListener('click', () => {
            if (testIndex > 0) {
                testIndex--;
            } else {
                const items = testiTrack.querySelectorAll('.testimonial-item');
                testIndex = items.length - 1; // loop to end
            }
            updateTestimonial();
        });

        window.addEventListener('resize', () => {
            updateTestimonial();
        });

        updateTestimonial();
    }

    // Newsletter Validation Logic
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterEmail = document.getElementById('newsletterEmail');
    const newsletterFeedback = document.getElementById('newsletterFeedback');

    if (newsletterForm && newsletterEmail && newsletterFeedback) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent page reload

            const emailValue = newsletterEmail.value.trim();
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            // Reset state
            newsletterFeedback.style.display = 'none';
            newsletterFeedback.className = 'form-text mt-2 text-center';
            newsletterEmail.classList.remove('is-invalid', 'is-valid');

            if (!emailValue) {
                newsletterFeedback.textContent = 'Please enter an email address.';
                newsletterFeedback.style.display = 'block';
                newsletterFeedback.classList.add('text-danger');
                newsletterEmail.classList.add('is-invalid');
            } else if (!emailPattern.test(emailValue)) {
                newsletterFeedback.textContent = 'Please enter a valid email address.';
                newsletterFeedback.style.display = 'block';
                newsletterFeedback.classList.add('text-danger');
                newsletterEmail.classList.add('is-invalid');
            } else {
                // Success simulation
                newsletterFeedback.textContent = 'Thank you for subscribing to Luméra Skin!';
                newsletterFeedback.style.display = 'block';
                newsletterFeedback.classList.add('text-success');
                newsletterEmail.classList.add('is-valid');

                // Optional: Clear input after success
                setTimeout(() => {
                    newsletterEmail.value = '';
                    newsletterEmail.classList.remove('is-valid');
                    newsletterFeedback.style.display = 'none';
                }, 4000);
            }
        });
    }

    // Back to Top Button Logic
    const backToTopBtn = document.getElementById('backToTop');

    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.style.opacity = '1';
                backToTopBtn.style.visibility = 'visible';
            } else {
                backToTopBtn.style.opacity = '0';
                backToTopBtn.style.visibility = 'hidden';
            }
        });

        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Initialize Owl Carousel for Shop by Concern
    if ($('.concern-carousel').length) {
        $('.concern-carousel').owlCarousel({
            loop: true,
            margin: 20,
            nav: false,
            dots: true,
            autoplay: true,
            autoplayTimeout: 3000,
            autoplayHoverPause: true,
            responsive: {
                0: {
                    items: 2
                },
                576: {
                    items: 3
                },
                992: {
                    items: 6
                }
            }
        });
    }
    // Initialize Owl Carousel for Customer Reviews
    if ($('#customerReviewsSlider').length) {
        $('#customerReviewsSlider').owlCarousel({
            loop: true,
            margin: 20,
            nav: false,
            dots: true,
            autoplay: true,
            autoplayTimeout: 5000,
            autoplayHoverPause: true,
            responsive: {
                0: {
                    items: 1
                },
                768: {
                    items: 2
                },
                992: {
                    items: 4
                }
            }
        });
    }
});
