/*
Implement a promise-based queue that processes async tasks with a concurrency limit of N.
*/

class PromiseBasedQueue {
    constructor(concurrency, maxRetries = 3) {
        this.concurrency = concurrency;
        this.queue = [];
        this.active = 0;
        this.maxRetries = maxRetries;
        this.totalRetries = 0;
    }
    add(task) {
        return new Promise((resolve, reject) => {
            this.queue.push({task, resolve, reject, retries: 0});
            this.process();
        })
    }
    process() {
        while (this.active < this.concurrency && this.queue.length > 0) {
            this.active++;
            const {task, resolve, reject, retries} = this.queue.shift();

            task()
            .then(resolve)
            .catch(err => {
                if (retries < this.maxRetries) {
                    this.totalRetries++;
                    this.queue.unshift({task, resolve, reject, retries: retries + 1});
                } else {
                    reject(err);
                }
            })
            .finally(() => {
                this.active--;
                this.process();
            });
        }
    }
    clear() {
        this.queue = [];
        this.active = 0;
        this.totalRetries = 0;
        this.process();
        return this;
    }
    getQueueLength() {
        return this.queue.length;
    }
    getActiveCount() {
        return this.active;
    }
    getRetries() {
        return this.totalRetries;
    }
    getQueue() {
        return this.queue;
    }
}

const queue = new PromiseBasedQueue(1);

// make 10 tasks
const tasks = [];
for (let i = 0; i < 10; i++) {
    const taskPromise = queue.add(() => new Promise((resolve) => {
        setTimeout(() => {
            resolve(`Task ${i + 1} completed`);
        }, 5000);
    }));

    taskPromise
        .then(message => console.log(message))
        .catch(error => console.log(`Task ${i + 1} failed: ${error.message}`));

    tasks.push(taskPromise);
}
