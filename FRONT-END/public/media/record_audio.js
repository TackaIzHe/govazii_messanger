class RecordAudioProcessor extends AudioWorkletProcessor {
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
        console.log("create instans of recorder processor");

        this.voice_buffer = new Float32Array();
        this.is_start = 0;

        this.port.onmessage = (event) => {
            const msg = event.data;

            switch (msg.command)
            {
                case "init":
                {
                    this.is_start = 1;
                    this.port.postMessage("voice recorder inited");
                    console.log("voice recorder inited")
                    break;
                }

                case "stop":
                {
                    this.is_start = 0;
                    console.log('voice recorder stoped');
                    break;
                }
            }
        };
    }

    process(inputs, outputs)
    {
        const input = inputs[0];
        const input_channel = input[0];

        const output = outputs[0];
        const output_channel = output[0];
        const output_channel_length = output_channel.length;

        this.port.postMessage(
            "pack",
            input
        )
        // Нужно добавить обработку звука от микрофона пользователя

        return true;
    }
}

registerProcessor('record_audio_processor', RecordAudioProcessor);