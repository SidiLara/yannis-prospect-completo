const { MessageMedia } = require('whatsapp-web.js');

class QueueService {
    constructor(whatsappClient, io) {
        this.client = whatsappClient;
        this.io = io;
        this.queue = [];
        this.processing = false;
        this.logs = [];
    }

    addBatch({ numbers, message, items, minDelay = 10, maxDelay = 30 }) {
        // Support legacy (numbers + message) or new (items array)
        let newItems = [];
        console.log(`Queue addBatch called. Items: ${items ? items.length : 0}, Numbers: ${numbers ? numbers.length : 0}`);

        const batchId = Date.now().toString();

        if (items && Array.isArray(items) && items.length > 0) {
            newItems = items.map(item => ({
                number: item.number.replace(/\D/g, ''),
                message: item.message,
                media: item.media, // { mimetype, data, filename }
                minDelay: item.minDelay || minDelay,
                maxDelay: item.maxDelay || maxDelay,
                status: 'PENDING',
                batchId
            }));
        } else if (numbers && Array.isArray(numbers) && numbers.length > 0) {
            newItems = numbers.map(number => ({
                number: number.replace(/\D/g, ''),
                message: message,
                minDelay,
                maxDelay,
                status: 'PENDING',
                batchId
            }));
        } else {
            return;
        }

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
            const chatId = `${item.number}@c.us`;

            if (item.media) {
                // Assuming media is { mimetype, data, filename }
                const media = new MessageMedia(item.media.mimetype, item.media.data, item.media.filename);
                // Use the standard sendMessage with media object and caption
                await this.client.sendMessage(chatId, media, { caption: item.message });
            } else {
                await this.client.sendMessage(chatId, item.message);
            }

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
