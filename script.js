// Vue 3 App with Genetic Algorithm Implementation
const { createApp } = Vue;

// Genetic Algorithm Class
class GeneticAlgorithm {
    constructor(populationSize, chromosomeLength, mutationRate, crossoverRate) {
        this.populationSize = populationSize;
        this.chromosomeLength = chromosomeLength;
        this.mutationRate = mutationRate;
        this.crossoverRate = crossoverRate;
        this.population = [];
        this.generation = 0;
        this.bestFitness = 0;
        this.bestIndividual = null;
    }

    // Initialize population
    initializePopulation() {
        this.population = [];
        for (let i = 0; i < this.populationSize; i++) {
            const genes = [];
            for (let j = 0; j < this.chromosomeLength; j++) {
                genes.push(Math.round(Math.random()));
            }
            this.population.push({
                genes: genes,
                fitness: 0,
                mutated: false,
                mutatedGene: null
            });
        }
    }

    // Fitness function (example: maximize the number of 1s)
    calculateFitness(individual) {
        const sum = individual.genes.reduce((acc, gene) => acc + gene, 0);
        return sum / this.chromosomeLength; // Normalized fitness between 0 and 1
    }

    // Evaluate all individuals
    evaluatePopulation() {
        this.population.forEach(individual => {
            individual.fitness = this.calculateFitness(individual);
        });
        
        // Sort by fitness (descending)
        this.population.sort((a, b) => b.fitness - a.fitness);
        
        // Update best individual
        if (this.population[0].fitness > this.bestFitness) {
            this.bestFitness = this.population[0].fitness;
            this.bestIndividual = { ...this.population[0] };
        }
    }

    // Selection (Tournament selection)
    selectParent() {
        const tournamentSize = 3;
        let best = null;
        
        for (let i = 0; i < tournamentSize; i++) {
            const randomIndex = Math.floor(Math.random() * this.populationSize);
            const individual = this.population[randomIndex];
            
            if (best === null || individual.fitness > best.fitness) {
                best = individual;
            }
        }
        
        return { ...best };
    }

    // Crossover (Single point crossover)
    crossover(parent1, parent2) {
        if (Math.random() > this.crossoverRate) {
            return [parent1, parent2];
        }
        
        const crossoverPoint = Math.floor(Math.random() * this.chromosomeLength);
        const child1 = { genes: [], fitness: 0, mutated: false, mutatedGene: null };
        const child2 = { genes: [], fitness: 0, mutated: false, mutatedGene: null };
        
        for (let i = 0; i < this.chromosomeLength; i++) {
            if (i < crossoverPoint) {
                child1.genes.push(parent1.genes[i]);
                child2.genes.push(parent2.genes[i]);
            } else {
                child1.genes.push(parent2.genes[i]);
                child2.genes.push(parent1.genes[i]);
            }
        }
        
        return [child1, child2];
    }

    // Mutation
    mutate(individual) {
        individual.mutated = false;
        individual.mutatedGene = null;
        
        for (let i = 0; i < this.chromosomeLength; i++) {
            if (Math.random() < this.mutationRate) {
                individual.genes[i] = 1 - individual.genes[i]; // Flip bit
                individual.mutated = true;
                individual.mutatedGene = i;
            }
        }
        
        return individual;
    }

    // Generate next generation
    generateNextGeneration() {
        const newPopulation = [];
        
        // Elitism: Keep the best individual
        newPopulation.push({ ...this.population[0] });
        
        // Generate rest of the population
        while (newPopulation.length < this.populationSize) {
            const parent1 = this.selectParent();
            const parent2 = this.selectParent();
            
            const [child1, child2] = this.crossover(parent1, parent2);
            
            const mutatedChild1 = this.mutate(child1);
            const mutatedChild2 = this.mutate(child2);
            
            newPopulation.push(mutatedChild1);
            if (newPopulation.length < this.populationSize) {
                newPopulation.push(mutatedChild2);
            }
        }
        
        this.population = newPopulation;
        this.generation++;
    }

    // Run one generation
    runGeneration() {
        this.evaluatePopulation();
        this.generateNextGeneration();
        return {
            generation: this.generation,
            bestFitness: this.bestFitness,
            averageFitness: this.getAverageFitness(),
            population: [...this.population]
        };
    }

    // Get average fitness
    getAverageFitness() {
        const sum = this.population.reduce((acc, individual) => acc + individual.fitness, 0);
        return sum / this.populationSize;
    }

    // Reset algorithm
    reset() {
        this.generation = 0;
        this.bestFitness = 0;
        this.bestIndividual = null;
        this.initializePopulation();
    }
}

// Vue App
const app = createApp({
    data() {
        return {
            // Algorithm parameters
            populationSize: 50,
            generations: 100,
            mutationRate: 0.1,
            crossoverRate: 0.8,
            chromosomeLength: 10,
            
            // Algorithm state
            geneticAlgorithm: null,
            population: [],
            currentGeneration: 0,
            bestFitness: 0,
            averageFitness: 0,
            bestIndividualIndex: 0,
            progress: 0,
            isRunning: false,
            isPaused: false,
            animationSpeed: 100, // milliseconds between generations
            
            // Animation timer
            animationTimer: null
        };
    },
    
    mounted() {
        this.initializeAlgorithm();
        this.showWelcomeMessage();
    },
    
    methods: {
        // Initialize genetic algorithm
        initializeAlgorithm() {
            this.geneticAlgorithm = new GeneticAlgorithm(
                this.populationSize,
                this.chromosomeLength,
                this.mutationRate,
                this.crossoverRate
            );
            this.geneticAlgorithm.initializePopulation();
            this.updateDisplay();
        },
        
        // Start algorithm
        startAlgorithm() {
            if (this.isRunning) return;
            
            this.isRunning = true;
            this.isPaused = false;
            
            this.showToast('الگوریتم ژنتیک شروع شد!', 'success');
            
            this.runGeneration();
        },
        
        // Pause algorithm
        pauseAlgorithm() {
            this.isRunning = false;
            this.isPaused = true;
            
            if (this.animationTimer) {
                clearTimeout(this.animationTimer);
                this.animationTimer = null;
            }
            
            this.showToast('الگوریتم متوقف شد', 'warning');
        },
        
        // Reset algorithm
        resetAlgorithm() {
            this.isRunning = false;
            this.isPaused = false;
            this.currentGeneration = 0;
            this.progress = 0;
            
            if (this.animationTimer) {
                clearTimeout(this.animationTimer);
                this.animationTimer = null;
            }
            
            this.initializeAlgorithm();
            
            this.showToast('الگوریتم ریست شد', 'info');
        },
        
        // Run one generation
        runGeneration() {
            if (!this.isRunning || this.currentGeneration >= this.generations) {
                this.isRunning = false;
                if (this.currentGeneration >= this.generations) {
                    this.showCompletionMessage();
                }
                return;
            }
            
            // Update algorithm parameters
            this.geneticAlgorithm.mutationRate = this.mutationRate;
            this.geneticAlgorithm.crossoverRate = this.crossoverRate;
            
            // Run generation
            const result = this.geneticAlgorithm.runGeneration();
            
            // Update display
            this.currentGeneration = result.generation;
            this.bestFitness = result.bestFitness;
            this.averageFitness = result.averageFitness;
            this.population = result.population;
            this.progress = (this.currentGeneration / this.generations) * 100;
            
            // Find best individual index
            this.bestIndividualIndex = this.population.findIndex(
                individual => individual.fitness === this.bestFitness
            );
            
            // Check for improvements
            if (result.generation % 10 === 0) {
                this.showProgressUpdate();
            }
            
            // Schedule next generation
            this.animationTimer = setTimeout(() => {
                this.runGeneration();
            }, this.animationSpeed);
        },
        
        // Update display
        updateDisplay() {
            if (this.geneticAlgorithm) {
                this.geneticAlgorithm.evaluatePopulation();
                this.population = [...this.geneticAlgorithm.population];
                this.bestFitness = this.geneticAlgorithm.bestFitness;
                this.averageFitness = this.geneticAlgorithm.getAverageFitness();
                this.bestIndividualIndex = 0;
            }
        },
        
        // Get fitness color
        getFitnessColor(fitness) {
            if (fitness >= 0.8) return 'linear-gradient(135deg, #d4edda, #c3e6cb)';
            if (fitness >= 0.6) return 'linear-gradient(135deg, #fff3cd, #ffeaa7)';
            if (fitness >= 0.4) return 'linear-gradient(135deg, #f8d7da, #f5c6cb)';
            return 'linear-gradient(135deg, #f8d7da, #f1b0b7)';
        },
        
        // Start demo
        startDemo() {
            document.getElementById('demo').scrollIntoView({ 
                behavior: 'smooth' 
            });
            
            this.showToast('به بخش نمایش خوش آمدید!', 'info');
        },
        
        // Show tutorial
        showTutorial() {
            document.getElementById('tutorial').scrollIntoView({ 
                behavior: 'smooth' 
            });
            
            this.showToast('آموزش الگوریتم ژنتیک', 'info');
        },
        
        // Show welcome message
        showWelcomeMessage() {
            Swal.fire({
                title: 'خوش آمدید!',
                text: 'به نمایش تعاملی الگوریتم ژنتیک خوش آمدید. این برنامه به شما کمک می‌کند تا مفاهیم الگوریتم ژنتیک را به صورت بصری یاد بگیرید.',
                icon: 'info',
                confirmButtonText: 'شروع کنیم',
                confirmButtonColor: '#667eea',
                background: '#fff',
                customClass: {
                    title: 'swal2-title',
                    content: 'swal2-content'
                }
            });
        },
        
        // Show progress update
        showProgressUpdate() {
            const improvement = this.bestFitness > 0.8 ? 'عالی' : 
                              this.bestFitness > 0.6 ? 'خوب' : 
                              this.bestFitness > 0.4 ? 'متوسط' : 'ضعیف';
            
            this.showToast(`نسل ${this.currentGeneration}: برازندگی ${improvement} (${this.bestFitness.toFixed(2)})`, 'success');
        },
        
        // Show completion message
        showCompletionMessage() {
            Swal.fire({
                title: 'تکمیل شد!',
                text: `الگوریتم پس از ${this.generations} نسل تکمیل شد. بهترین برازندگی: ${this.bestFitness.toFixed(3)}`,
                icon: 'success',
                confirmButtonText: 'متوجه شدم',
                confirmButtonColor: '#28a745',
                background: '#fff',
                customClass: {
                    title: 'swal2-title',
                    content: 'swal2-content'
                }
            });
            
            this.showToast('الگوریتم با موفقیت تکمیل شد!', 'success');
        },
        
        // Show toast notification
        showToast(message, type = 'info') {
            // Create toast element
            const toast = document.createElement('div');
            toast.className = `toast-notification toast-${type}`;
            toast.innerHTML = `
                <div class="toast-content">
                    <i class="fas fa-${this.getToastIcon(type)}"></i>
                    <span>${message}</span>
                </div>
            `;
            
            // Add to page
            document.body.appendChild(toast);
            
            // Show animation
            setTimeout(() => {
                toast.classList.add('show');
            }, 100);
            
            // Remove after 3 seconds
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => {
                    if (toast.parentNode) {
                        toast.parentNode.removeChild(toast);
                    }
                }, 300);
            }, 3000);
        },
        
        // Get toast icon
        getToastIcon(type) {
            switch (type) {
                case 'success': return 'check-circle';
                case 'warning': return 'exclamation-triangle';
                case 'error': return 'times-circle';
                default: return 'info-circle';
            }
        },
        
        // Show algorithm explanation
        showAlgorithmExplanation() {
            Swal.fire({
                title: 'الگوریتم ژنتیک چگونه کار می‌کند؟',
                html: `
                    <div class="text-right">
                        <p><strong>1. مقداردهی اولیه:</strong> ایجاد جمعیت تصادفی</p>
                        <p><strong>2. ارزیابی:</strong> محاسبه برازندگی هر فرد</p>
                        <p><strong>3. انتخاب:</strong> انتخاب والدین بر اساس برازندگی</p>
                        <p><strong>4. ترکیب:</strong> ایجاد فرزندان جدید</p>
                        <p><strong>5. جهش:</strong> اعمال تغییرات تصادفی</p>
                        <p><strong>6. تکرار:</strong> تشکیل نسل جدید</p>
                    </div>
                `,
                icon: 'question',
                confirmButtonText: 'متوجه شدم',
                confirmButtonColor: '#667eea',
                background: '#fff',
                customClass: {
                    title: 'swal2-title',
                    content: 'swal2-content'
                }
            });
        }
    },
    
    watch: {
        // Watch for parameter changes
        populationSize() {
            if (!this.isRunning) {
                this.initializeAlgorithm();
            }
        },
        
        mutationRate() {
            if (this.geneticAlgorithm) {
                this.geneticAlgorithm.mutationRate = this.mutationRate;
            }
        },
        
        crossoverRate() {
            if (this.geneticAlgorithm) {
                this.geneticAlgorithm.crossoverRate = this.crossoverRate;
            }
        }
    }
});

// Mount the app
app.mount('#app');

// Add global error handling
window.addEventListener('error', (event) => {
    console.error('Application error:', event.error);
    app.showToast('خطایی رخ داد. لطفاً صفحه را بارگذاری مجدد کنید.', 'error');
});

// Add keyboard shortcuts
document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
            case 's':
                event.preventDefault();
                if (app.isRunning) {
                    app.pauseAlgorithm();
                } else {
                    app.startAlgorithm();
                }
                break;
            case 'r':
                event.preventDefault();
                app.resetAlgorithm();
                break;
        }
    }
});

// Add smooth scrolling for navigation links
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

// Add intersection observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.card, .stat-card, .individual');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}); 