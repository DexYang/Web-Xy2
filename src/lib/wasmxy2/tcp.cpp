
// #include "libpng/png.h"


#define MAX(a, b) (((a) > (b)) ? (a) : (b))
#define MIN(a, b) (((a) > (b)) ? (b) : (a))

struct _PIXEL {
    unsigned char R; // 红色
    unsigned char G; // 绿色
    unsigned char B; // 蓝色
    unsigned char A; // 通道
};

// 帧的文件头
struct FRAME {
    unsigned int Key_X;			// 图片的关键位X
    unsigned int Key_Y;			// 图片的关键位Y
    unsigned int Width;			// 图片的宽度，单位像素
    unsigned int Height;		// 图片的高度，单位像素
};

char* StringAdjust(char* p) {
	int i;
	for (i = 0; p[i]; i++) {
		if (p[i] >= 'A' && p[i] <= 'Z') p[i] += 'a' - 'A';
		else if (p[i] == '/') p[i] = '\\';
	}
	return p;
}

unsigned long StringId(char* str) {
	int i;
	unsigned int v;
	static unsigned m[70];
	strncpy((char*)m, str, 256);
	for (i = 0; i < 256 / 4 && m[i]; i++);
	m[i++] = 0x9BE74448, m[i++] = 0x66F42C48;
	v = 0xF4FA8928;

	unsigned int cf = 0;
	unsigned int esi = 0x37A8470E;
	unsigned int edi = 0x7758B42B;
	unsigned int eax = 0;
	unsigned int ebx = 0;
	unsigned int ecx = 0;
	unsigned int edx = 0;
	unsigned long long temp = 0;
	while (true) {
		// mov ebx, 0x267B0B11
		ebx = 0x267B0B11;
		// rol v, 1
		cf = (v & 0x80000000) > 0 ? 1 : 0;
		v = ((v << 1) & 0xFFFFFFFF) + cf;
		// xor ebx, v
		ebx = ebx ^ v;
		// mov eax, [eax + ecx * 4]
		eax = m[ecx];
		// mov edx, ebx
		edx = ebx;
		// xor esi, eax
		esi = esi ^ eax;
		// xor edi, eax
		edi = edi ^ eax;
		// add edx, edi
		temp = (unsigned long long)edx + (unsigned long long)edi;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		edx = temp & 0xFFFFFFFF;
		// or edx, 0x2040801
		edx = edx | 0x2040801;
		// and edx, 0xBFEF7FDF
		edx = edx & 0xBFEF7FDF;
		// mov eax, esi
		eax = esi;
		// mul edx
		temp = (unsigned long long)eax * (unsigned long long)edx;
		eax = temp & 0xffffffff;
		edx = (temp >> 32) & 0xffffffff;
		cf = edx > 0 ? 1 : 0;
		// adc eax, edx
		temp = (unsigned long long)eax + (unsigned long long)edx + (unsigned long long)cf;
		eax = temp & 0xffffffff;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		// mov edx, ebx
		edx = ebx;
		// adc eax, 0
		temp = (unsigned long long)eax + (unsigned long long)cf;
		eax = temp & 0xffffffff;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		// add edx, esi
		temp = (unsigned long long)edx + (unsigned long long)esi;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		edx = temp & 0xFFFFFFFF;
		// or edx, 0x804021
		edx = edx | 0x804021;
		// and edx, 0x7DFEFBFF
		edx = edx & 0x7DFEFBFF;
		// mov esi, eax
		esi = eax;
		// mov eax, edi
		eax = edi;
		// mul edx
		temp = (unsigned long long)eax * (unsigned long long)edx;
		eax = temp & 0xffffffff;
		edx = (temp >> 32) & 0xffffffff;
		cf = edx > 0 ? 1 : 0;
		// add edx, edx
		temp = (unsigned long long)edx + (unsigned long long)edx;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		edx = temp & 0xFFFFFFFF;
		// adc eax, edx
		temp = (unsigned long long)eax + (unsigned long long)edx + (unsigned long long)cf;
		eax = temp & 0xffffffff;
		cf = (temp & 0x100000000) > 0 ? 1 : 0;
		// jnc _skip
		if (cf != 0) {
			// add eax, 2
			temp = (unsigned long long)eax + 2;
			cf = (temp & 0x100000000) > 0 ? 1 : 0;
			eax = temp & 0xFFFFFFFF;
		}
		// inc ecx;
		ecx += 1;
		// mov edi, eax
		edi = eax;
		// cmp ecx, i  jnz _loop
		if (ecx - i == 0) break;
	}
	// xor esi, edi
	esi = esi ^ edi;
	// mov v, esi
	v = esi;
	return v;
}

_PIXEL RGB565to888(unsigned short color, unsigned char Alpha) {
	_PIXEL pixel;

	unsigned int r = (color >> 11) & 0x1f;
	unsigned int g = (color >> 5) & 0x3f;
	unsigned int b = (color) & 0x1f;


	pixel.R = (r << 3) | (r >> 2);
	pixel.G = (g << 2) | (g >> 4);
	pixel.B = (b << 3) | (b >> 2);
	pixel.A = Alpha;

	return pixel;
}

void readColorPal(uint8_t* lp, uint8_t* out) {
	unsigned short* short_lp = (unsigned short*)lp;
	_PIXEL* Palette32 = (_PIXEL*) out; // 分配32bit调色板的空间
	for (int k = 0; k < 256; k++) {
		Palette32[k] = RGB565to888(*short_lp++, 0xff); // 16to32调色板转换
	}
}

FRAME* readFrame(uint8_t* lp, uint32_t* pal, uint8_t* out) {
	uint8_t* data = (uint8_t*)lp;
	FRAME* frame = (FRAME*)data;

	data += sizeof(FRAME);
	uint32_t* line = (uint32_t*)data; //压缩像素行

	uint32_t linelen, linepos, color, h;
	uint8_t style, alpha, repeat;

	uint32_t PixelCount = frame->Width * frame->Height; // 计算总像素值
	uint32_t* wdata = (uint32_t*) out;
	uint32_t* wdata2 = wdata;
	uint8_t* BP = (uint8_t*)wdata;
	memset(wdata, 0, PixelCount * 4);

	linelen = frame->Width; //行总长度
	linepos = 0;           //记录行长度
	style = 0;
	alpha = 0;  // Alpha
	repeat = 0; // 重复次数
	color = 0;  //重复颜色

	uint8_t* rdata;

	for (h = 0; h < frame->Height; h++) {
		wdata = wdata2 + linepos;
		linepos += linelen;
		rdata = lp + line[h];
		if (!*rdata) {  //法术隔行处理
			if (h > 0 && *(lp + line[h - 1])) {
				memcpy(wdata, wdata - linelen, linelen * 4);
			}
		} else {
			while (*rdata) {  // {00000000} 表示像素行结束，如有剩余像素用透明色代替
				style = (*rdata & 0xC0) >> 6; // 取字节的前两个比特
				switch (style) {
				case 0:   // {00******} 
					if (*rdata & 0x20) {  // {001*****} 表示带有Alpha通道的单个像素
						alpha = ((*rdata++) & 0x1F) << 3; // 0x1f=(11111) 获得Alpha通道的值
						//alpha = (alpha<<3)|(alpha>>2);
						*wdata++ = (pal[*rdata++] & 0xFFFFFF) | (alpha << 24); //合成透明
					} else {  // {000*****} 表示重复n次带有Alpha通道的像素
						repeat = (*rdata++) & 0x1F; // 获得重复的次数
						alpha = (*rdata++) << 3;    // 获得Alpha通道值
						//alpha = (alpha<<3)|(alpha>>2);
						color = (pal[*rdata++] & 0xFFFFFF) | (alpha << 24); //合成透明
						while (repeat)
						{
							*wdata++ = color; //循环固定颜色
							repeat--;
						}
					}
					break;
				case 1:  // {01******} 表示不带Alpha通道不重复的n个像素组成的数据段
					repeat = (*rdata++) & 0x3F; // 获得数据组中的长度
					while (repeat) {
						*wdata++ = pal[*rdata++]; //循环指定颜色
						repeat--;
					}
					break;
				case 2:  // {10******} 表示重复n次像素
					repeat = (*rdata++) & 0x3F; // 获得重复的次数
					color = pal[*rdata++];
					while (repeat) {
						*wdata++ = color;
						repeat--;
					}
					break;
				case 3:  // {11******} 表示跳过n个像素，跳过的像素用透明色代替
					repeat = (*rdata++) & 0x3f; // 获得重复次数
					if (!repeat) { //非常规处理
						if ((wdata[-1] & 0xFFFFFF) == 0 && h > 0) //黑点
							wdata[-1] = wdata[-(int)linelen];
						else
							wdata[-1] = wdata[-1] | 0xFF000000; //边缘
						rdata += 2;
						break;
					}
					wdata += repeat; //跳过
					break;
				}
			}
		}
	}

	return frame;
}


// struct WAS {
// 	uint16_t flag;
// 	uint16_t head_size;
// 	uint16_t direction_num;
// 	uint16_t frame_num;
// 	uint16_t width;
// 	uint16_t height;
// 	int16_t x;
// 	int16_t y;
// };


// struct mem_encode {
//   char *buffer;
//   size_t size;
// };

// static void PngWriteCallback(png_structp  png_ptr, png_bytep data, png_size_t length) {
//     struct mem_encode* p=(struct mem_encode*)png_get_io_ptr(png_ptr); /* was png_ptr->io_ptr */
	
// 	size_t nsize = p->size + length;

// 	/* allocate or grow buffer */
// 	if(p->buffer)
// 		p->buffer = (char *)realloc(p->buffer, nsize);
// 	else
// 		p->buffer = (char *)malloc(nsize);

// 	if(!p->buffer)
// 		png_error(png_ptr, "Write Error");

// 	/* copy new bytes to end of buffer */
// 	memcpy(p->buffer + p->size, data, length);
// 	p->size += length;
// }

// void readWASToAPNG(uint8_t* lp, uint32_t* pal, uint32_t* result) {
// 	uint8_t* data = (uint8_t*)lp;
// 	WAS* was = (WAS*)data;
// 	data += sizeof(WAS);

// 	int seq[100];
// 	if (was->head_size > 12) {
// 		for (int i = 0; i < was->head_size - 12 && i < 100; i++) {
// 			seq[i] = *data++;
// 		}
// 	}
	
// 	data += 512;  // 跳过调色板
// 		// 创建png
	

// 	for (int i = 0; i < was->direction_num; i++) {
// 		int max_w = 0;
// 		int max_h = 0;
// 		int min_x = 0;
// 		int min_y = 0;
// 		uint8_t* tdata = data;
		
// 		for (int j = 0; j < was->frame_num; j++) {
// 			uint32_t offset = *(uint32_t*)data;
// 			if (offset == 0) {  // 重复帧
// 				continue;
// 			} 
// 			uint8_t* ptr = lp + offset + 4 + was->head_size;
// 			FRAME* frame = (FRAME*)ptr;
// 			// 相对偏移
// 			int relative_x = was->x - frame->Key_X;
// 			int relative_y = was->y - frame->Key_Y;
// 			// 取宽高的最大值，需要加上xy偏移，但同时xy又有负数的情况
// 			max_w = MAX(MAX(frame->Width, max_w), frame->Width + relative_x);
// 			max_h = MAX(MAX(frame->Height, max_h), frame->Height + relative_y); 
// 			min_x = MIN(min_x, relative_x);
// 			min_y = MIN(min_y, relative_y);
// 			//
// 			data += 4;
// 		}

// 		min_x = -min_x;  // 最小负数的绝对值
// 		min_y = -min_y;
// 		max_w += min_x;  // 负向扩展宽高
// 		max_h += min_y;

// 		png_structp png_ptr  = png_create_write_struct(PNG_LIBPNG_VER_STRING, NULL, NULL, NULL);

// 		png_infop   info_ptr = png_create_info_struct(png_ptr);

// 		struct mem_encode state;

// 		state.buffer = NULL;
// 		state.size = 0;
		
// 		png_set_write_fn(png_ptr, &state, PngWriteCallback, NULL);

// 		if (png_ptr != NULL && info_ptr != NULL && setjmp(png_jmpbuf(png_ptr)) == 0) {
// 			unsigned int rowbytes;

// 			png_bytepp rows = (png_bytepp)malloc(max_h*sizeof(png_bytep));
// 			uint8_t* argb = (uint8_t*)malloc(max_w * max_h * 4);
// 			uint8_t* out  = (uint8_t*)malloc(max_w * max_h * 4);

// 			if (rows && argb && out) {
// 				// png_set_compression_level(png_ptr, 1);

// 				png_set_IHDR(png_ptr, info_ptr, max_w, max_h, 8, 6, 0, 0, 0);

// 				png_set_acTL(png_ptr, info_ptr, was->frame_num, 0);

// 				png_write_info(png_ptr, info_ptr);

// 				rowbytes = png_get_rowbytes(png_ptr, info_ptr);

// 				/* 帧处理 */
// 				for (int j = 0; j < was->frame_num; j++) {
// 					uint32_t offset = *(uint32_t*)tdata;
// 					// double startTime1 = clock();//1计时结束
// 					if (offset != 0) {
// 						uint8_t* ptr = lp + offset + 4 + was->head_size;
// 						FRAME* frame = (FRAME*)ptr;
// 						// 相对偏移并修正负数
// 						frame->Key_X = was->x - frame->Key_X + min_x;
// 						frame->Key_Y = was->y - frame->Key_Y + min_y;
						
// 						readFrame(ptr, pal, out);

// 						for (int y = 0; y < max_h; y++) {
// 							for (int x = 0; x < max_w; x++) {
// 								int index = (y * max_w + x) * 4;
// 								if (y < frame->Key_Y || y >= frame->Key_Y + frame->Height || x < frame->Key_X || x >= frame->Key_X + frame->Width) {
// 									argb[index] = 0;
// 									argb[index+1] = 0;
// 									argb[index+2] = 0;
// 									argb[index+3] = 0;
// 								} else {
// 									int out_y = y - frame->Key_Y;
// 									int out_x = x - frame->Key_X;
// 									int out_index = (out_y * frame->Width + out_x) * 4;

// 									argb[index] = out[out_index+0];  	// 
// 									argb[index+1] = out[out_index+1];	// 
// 									argb[index+2] = out[out_index+2];	// b
// 									argb[index+3] = out[out_index+3];	// 
// 								}
// 							}
// 						}
// 						for (int y = 0; y < max_h; y++)
// 							rows[y] = argb + y * rowbytes;
// 					}
					
// 					// double endTime1 = clock();//1计时结束

// 					// printf("duration %f \n", (double)(endTime1 - startTime1) / CLOCKS_PER_SEC);
// 					png_write_frame_head(png_ptr, info_ptr, NULL, max_w, max_h, 0, 0, 12, 100, PNG_DISPOSE_OP_NONE, PNG_BLEND_OP_SOURCE);
// 					png_write_image(png_ptr, rows);
// 					png_write_frame_tail(png_ptr, info_ptr);
// 					tdata += 4;
// 				}
// 			}
// 			png_write_end(png_ptr, info_ptr);
// 			free(rows);
// 			free(out);
// 			free(argb);
// 		}
		
// 		struct mem_encode* p=(struct mem_encode*)png_get_io_ptr(png_ptr); /* was png_ptr->io_ptr */

// 		result[i] = (uint32_t)p->buffer;
// 		result[i + 1] = (uint32_t)p->size;

// 		png_destroy_write_struct(&png_ptr, &info_ptr);
// 	}
	
// }


// void readFrameToPNG(uint8_t* lp, uint32_t* pal, uint8_t* out, uint32_t* result) {
// 	size_t out_size;
// 	FRAME* frame = readFrame(lp, pal, out);
// 	double startTime1 = clock();//1计时开始
// 	png_structp png_ptr  = png_create_write_struct(PNG_LIBPNG_VER_STRING, NULL, NULL, NULL);
//     png_infop   info_ptr = png_create_info_struct(png_ptr);
// 	if (png_ptr != NULL && info_ptr != NULL && setjmp(png_jmpbuf(png_ptr)) == 0) {
// 		unsigned int rowbytes;

// 		png_set_IHDR(png_ptr, info_ptr, frame->Width, frame->Height, 8, 6, 0, 0, 0);

//         rowbytes = png_get_rowbytes(png_ptr, info_ptr);

// 		png_bytepp   rows = (png_bytepp)malloc(frame->Height*sizeof(png_bytep));
		
// 		for (int y = 0; y < frame->Height; y++)
// 			rows[y] = out + y * rowbytes;

// 		png_set_rows(png_ptr, info_ptr, rows);
//     	/* static */
// 		struct mem_encode state;

// 		state.buffer = NULL;
// 		state.size = 0;
		
// 		png_set_write_fn(png_ptr, &state, PngWriteCallback, NULL);

//     	png_write_png(png_ptr, info_ptr, PNG_TRANSFORM_IDENTITY, NULL);

// 		result[0] = (uint32_t)state.buffer;
// 		result[1] = (uint32_t)state.size;
// 	}
// 	png_destroy_write_struct(&png_ptr, &info_ptr);

// 			double endTime1 = clock();//1计时结束

// 		printf("duration %f \n", (double)(endTime1 - startTime1) / CLOCKS_PER_SEC);
// }