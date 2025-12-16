class QueueService {
    constructor(whatsappClient, io) {
        this.client = whatsappClient;
        this.io = io;
        this.queue = [];
        this.processing = false;
        this.logs = [];
    }

    addBatch({ numbers, message, minDelay = 10, maxDelay = 30 }) {
        // Validate inputs
        if (!numbers || !Array.isArray(numbers) || numbers.length === 0) return;

        const batchId = Date.now().toString();

        const newItems = numbers.map(number => ({
            number: number.replace(/\D/g, ''), // Clean number
            message: message,
            minDelay,
            maxDelay,
            status: 'PENDING', // PENDING, SENT, FAILED
            batchId
        }));

        this.queue.push(...newItems);
        this.emitQueueUpdate();

        if (!this.processing) {
            this.processQueue();
        }
    }

    async processQueue() {
        if (this.queue.length === 0) {
            this.processing = false;
            this.emitQueueUpdate();
            return;
        }

        this.processing = true;
        const item = this.queue[0]; // Peek

        // Calculate random delay
        const delay = Math.floor(Math.random() * (item.maxDelay - item.minDelay + 1) + item.minDelay) * 1000;

        console.log(`Sending to ${item.number} in ${delay / 1000}s`);
        this.io.emit('queue_processing', { currentRaw: item, delay });

        // Wait for delay
        await new Promise(resolve => setTimeout(resolve, delay));

        // Send
        try {
            // Format for whatsapp-web.js (usually number@c.us)
            // Assuming Brazil setup (55 + 2 digits DDD + 9 + 8 digits = 13 total usually, or 12 for landlines)
            // But wwebjs handles most formatting if we pass just numbers + '@c.us'

            const chatId = `${item.number}@c.us`;

            await this.client.sendMessage(chatId, item.message);

            this.log(item, 'SUCCESS');
        } catch (error) {
            console.error(`Failed to send to ${item.number}:`, error);
            this.log(item, 'FAILED', error.message);
        }

        // Remove from queue
        this.queue.shift();
        this.emitQueueUpdate();

        // Recursively process next
        this.processQueue();
    }

    log(item, status, error = null) {
        const logItem = {
            ...item,
            status,
            error,
            timestamp: new Date().toISOString()
        };
        this.logs.unshift(logItem); // Newest first
        // Limit logs size
        if (this.logs.length > 500) this.logs.pop();

        this.io.emit('log_update', logItem);
    }

    emitQueueUpdate() {
        this.io.emit('queue_update', {
            queueLength: this.queue.length,
            processing: this.processing
        });
    }
}

module.exports = QueueService;
