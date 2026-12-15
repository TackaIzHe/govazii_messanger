class PlayAudioProcessor extends AudioWorkletProcessor {
    static get parameterDescriptors()
    {
        return [{
            name: "my_voice_volume",
            defaultValue: 1,
            minValue: 0,
            maxValue: 2
        }]
    }

    constructor()
    {
        super();
        console.log("create instans of player processor");

        this.media_queue = [];
        this.currentChunk = null;
        this.chunkOffset = 0;
        this.is_start = 0;

        this.port.onmessage = (event) => {
            const msg = event.data;

            switch (msg.command)
            {
                case "init":
                {
                    this.is_start = 1;
                    this.port.postMessage("voice player inited")
                    console.log("voice player inited")
                    break;
                }

                case "set_pack":
                {
                    this.media_queue.push(event.data.media_pack);  
                    break;
                }

                case "stop":
                {
                    this.chunkQueue = [];
                    this.media_queue = null;
                    this.chunkOffset = 0;
                    this.is_start = 0;
                    console.log('voice player stoped');
                    break;
                }
            }
        };
    }

    process(inputs, outputs)
    {
        if (!this.is_start)
            return false;

        const input = inputs[0];
        const input_channel = input[0];

        const output = outputs[0];
        const output_channel = output[0];
        const output_channel_length = output_channel.length; 

        for (let i = 0; i < output_channel_length; i++)
        {
            if (this.currentChunk === null)
            {
                if (this.media_queue.length > 0)
                {
                    this.currentChunk = this.media_queue.shift();
                    this.chunkOffset = 0;
                }
            }

            if (this.currentChunk !== null && this.chunkOffset < this.currentChunk.length)
            {
                for (let j = 0; j < this.currentChunk.length; j++)
                {
                    output_channel[i] = this.currentChunk[this.chunkOffset];
                    this.chunkOffset++

                    if (this.chunkOffset >= this.media_queue.length)
                    {
                        this.currentChunk = null;
                        console.log('pack ended');
                    }
                }
            }
            else
            {
                output_channel[i] = 0;
            }
        }

        return true;
    }
}

registerProcessor('play_audio_processor', PlayAudioProcessor);
