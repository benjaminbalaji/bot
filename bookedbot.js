const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');
// telegram token
const token = "8168852769:AAF5PdhKFHsj1YZOBoZ1c_6pSwj5hAK9NW0";
// remove bg token
const bgtoken = "ePib58U5rZgnXxJPqtD7c7q5";
// setting up the bot
const bot = new TelegramBot(token, {polling: true});

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const first_name = msg.from.first_name;
    const last_name = msg.from.last_name;
    const fullname = first_name+' '+last_name;

        if(msg.photo){
            // getting the image in best resoultion
            const photo = msg.photo[msg.photo.length - 1];
            const file = await bot.getFile(photo.file_id);
            const fileUrl = `https://api.telegram.org/file/bot${token}/${file.file_path}`;
            bot.sendMessage(chatId, 'Processing your image...');
            
            try {
                const processedImage = await removeBackground(fileUrl);
                const outputFilePath = './output.png';
    
                // Save the processed image locally in binary format
                fs.writeFileSync(outputFilePath, processedImage, 'binary');
    
                // Send the processed image back to the user
                await bot.sendPhoto(chatId, outputFilePath);
            }catch (err) {
                console.error('Error:', err);
                bot.sendMessage(chatId, `Failed to process the image. Please try again, ${fullname}`);
            }
             } else {
                bot.sendMessage(chatId, `Please send an image to remove its background, ${fullname}`);
             }

             async function removeBackground(imageUrl) {
                const response = await axios({
                    method: 'post',
                    url: 'https://api.remove.bg/v1.0/removebg',
                    data: {
                        image_url: imageUrl,
                        size: 'auto'
                    },
                    headers: {
                        'X-Api-Key': bgtoken
                    },
                    responseType: 'arraybuffer'
                });
            
                if (response.status !== 200) {
                    throw new Error('Failed to process the image.');
                }
            
                return response.data;
            }
            
        }
);