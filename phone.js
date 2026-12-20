// Onvoice on an iPhone, drawn in HTML and played like the real thing. Each .iph[data-scene] in a
// page becomes a phone showing the app's own screens (see phone.css for where the sizes come from).
// Every word on these screens is made up: Alex, Josh, Priya and Sam are sample people.
//
// A scene is an async function that drives the phone: p.go() moves between screens, p.say() streams
// speech into the live screen, p.ask() plays a request and what Onvoice did about it. Scenes pause
// while the phone is off screen. With reduced motion, a scene runs to its end at once and stays there.
(() => {
  const ICONS = {
    'chevron-down': 'M102 168Q102 168 102 168Q113 163 123 169Q127 171 191 235Q191 235 256 300L321 235Q385 171 389 169Q398 163 409 168Q426 175 424 192Q423 199 414 209Q405 219 345 279Q284 341 274 349.5Q264 358 256 358Q248 358 238 349.5Q228 341 167 279Q107 219 98 209Q89 199 88 192Q86 176 102 168Z',
    'chevron-back': 'M322 95Q322 95 322 95Q329 93 337 96.5Q345 100 349 107Q355 118 349 129Q348 132 283 197Q283 197 218 262L283 327Q348 392 349 395Q353 402 351 410Q350 419 342.5 425Q335 431 326 430Q319 429 309 420Q299 411 239 351Q178 290 169 280Q160 270 160 262Q160 254 168.5 244.5Q177 235 237 175Q309 102 313.5 99Q318 96 322 95Z',
    'chevron-forward': 'M179 95Q179 95 179 95Q187 93 195 97Q198 98 273 173Q335 234 343.5 244Q352 254 352 262Q352 270 343.5 280Q335 290 273 351Q213 411 203 420Q193 429 186 430Q177 431 169.5 425Q162 419 161 410Q159 402 163 395Q164 392 229 327Q229 327 294 262L229 197Q164 132 163 129Q159 122 161 114Q163 98 179 95Z',
    'home': 'M257 39Q267 39 273.5 43.5Q280 48 306 73L336 102V83Q337 64 338 63Q341 57 347 55Q349 54 376.5 54Q404 54 408 56Q414 59 415 66Q416 70 416 124V179L453 214Q490 249 493 253Q496 258 495.5 264.5Q495 271 490 275Q479 282 469 273Q436 244 267 81Q260 73 256 73Q252 73 245 80.5Q238 88 139.5 181.5Q41 275 38 277Q30 280 22 275Q17 271 16.5 264.5Q16 258 19 253Q21 250 128 147.5Q235 45 237 44Q239 42 244 40Q249 38 257 39ZM249 109Q249 109 249 109Q256 103 262 108Q266 111 352.5 194Q439 277 444 281Q444 281 448 286V374V462L445 467Q438 483 421 486Q415 487 366 486Q366 486 316 486L312 483Q308 481 306 477.5Q304 474 304 402Q304 402 303 330L301 328L299 326H256H213L211 328L209 330L208 402Q208 474 206 477.5Q204 481 200 483Q200 483 196 486H146Q90 487 82 483Q72 478 67 468Q67 468 64 462V374V286L68 281Q72 277 158.5 195Q245 113 249 109Z',
    'home-outline': 'M244 40Q261 34 275 44Q277 46 307 74L336 102V83Q337 64 338 63Q341 57 347 55Q349 54 377 54H404L408 56Q412 59 414 62L416 66V123L417 179L454 215Q492 251 493 254Q497 258 495 266Q495 270 490 274Q485 278 480 278Q473 278 459 264L448 254V358Q448 461 446 465Q441 478 427 484L422 486H369H316L312 484Q308 481 306 478L304 475V403L303 330L301 328L299 326H256H213L211 328L209 330L208 403V475L206 478Q204 481 200 484L196 486H143H90L85 484Q70 478 66 464Q64 459 64 356.5Q64 254 63.5 254Q63 254 52 265Q36 281 26 277Q11 270 17 256Q19 253 31 241Q48 224 141.5 135Q235 46 237 44Q239 42 244 40ZM336 146Q257 70 256.5 70Q256 70 176 146L96 222V338V454H136H176V390V326L178 320Q185 305 200 297L205 295H256H307L312 297Q327 305 334 320L336 326V390V454H376H416V338V222ZM384 117V86H376H368V109V133L376 140L384 148Z',
    'time-outline': 'M241 55Q256 54 269 55Q351 60 407 119Q452 167 462 234Q464 244 464 262Q464 280 462 290Q454 345 421 388Q405 411 382 427Q339 460 284 468Q274 470 256 470Q238 470 228 468Q173 460 130 427Q107 411 91 388Q58 345 50 290Q48 280 48 262Q48 244 50 234Q58 180 91 136Q107 114 130 97Q181 59 241 55ZM284 88Q278 87 261.5 86.5Q245 86 240 87Q212 90 193 98Q149 115 119.5 151Q90 187 82 235Q81 244 81 262Q81 280 82 289Q89 332 114 366Q139 400 178 420Q214 438 256 438Q298 438 334 420Q372 400 397 366.5Q422 333 430 290Q431 281 431 262.5Q431 244 430 235Q420 175 378 135Q338 98 284 88ZM252 119Q252 119 252 119Q258 117 263.5 120Q269 123 271 130Q272 133 272 197Q272 197 272 262H314Q355 262 359 264Q372 270 367 284Q364 292 355 294Q350 294 301 294Q301 294 252 294L248 292Q244 289 242 286Q242 286 240 283V208Q240 133 241 130Q243 121 252 119Z',
    'people-outline': 'M320 88Q338 84 357 89Q379 94 394.5 109.5Q410 125 416 147Q418 155 418 169Q418 183 416 191Q409 220 389 239Q378 249 367 254Q352 262 336 262Q306 262 284 239Q266 222 259 202Q246 161 263.5 128Q281 95 320 88ZM141 118Q145 118 145 118Q153 117 167 121Q184 126 196 138Q216 158 216 188Q216 222 192 246Q163 275 128 263Q91 250 80 207Q75 187 80 170Q85 148 102 134Q118 120 141 118ZM349 120Q324 114 306 127Q288 140 286 163Q285 178 290 191Q296 210 311 221Q326 232 341 230Q356 227 368 214Q380 201 384 183Q389 165 383 150Q374 125 349 120ZM157 151Q147 149 136 152Q122 155 115 167Q109 177 110 191Q111 205 118 215Q131 235 149 234Q167 233 178 210.5Q189 188 180 170Q173 156 157 151ZM123 286Q131 285 151 285.5Q171 286 178 287Q207 293 216 300Q218 301 220 305Q224 313 219.5 320.5Q215 328 206 328Q202 328 196 325Q157 310 115 321Q77 330 59 356Q50 369 50 373Q50 374 104 374Q149 374 155.5 374.5Q162 375 166 379Q173 387 169 396Q166 403 158 405Q155 406 95 406H35L30 403Q21 399 17 388Q13 375 25 351Q32 337 43 326Q73 293 123 286ZM315 295Q322 294 343 295Q364 296 369 297Q426 306 461 341Q482 363 492 391Q495 401 495 409Q495 417 493 422Q488 432 478 436Q474 438 336.5 438Q199 438 195 436Q185 433 179 422Q176 416 176 409Q177 385 198 356Q211 339 228 327Q266 300 315 295ZM363 328Q363 328 363 328Q357 327 342 326.5Q327 326 323 326Q289 330 267 341Q237 355 221 379Q212 393 210 404Q210 404 209 406H336Q463 406 463 405Q463 401 455 386Q430 339 363 328Z',
    'text': 'M147 80Q153 79 158 81Q166 83 170 89Q172 93 233 255Q294 417 294 422Q294 431 287 437Q280 443 272 443Q261 443 255 435Q252 432 236 388Q219 343 217 338L215 332H152H89L71 380Q53 427 52 431Q48 439 39.5 442Q31 445 23 441Q9 435 10 420Q11 415 71.5 253Q132 91 134 89Q139 82 147 80ZM156 175Q153 168 151.5 168Q150 168 128 227Q106 286 107 287Q108 288 152 288Q196 288 197 286Q198 284 156 175ZM382 177Q399 174 417 177Q445 182 466.5 201Q488 220 497 247Q501 258 501.5 270.5Q502 283 502 347V426L500 431Q496 438 488 442Q485 443 480 443Q475 443 472 442Q461 437 458 425V422L454 424Q435 437 407 442Q379 447 357 442Q322 433 307 402Q293 374 300 345Q313 295 380 286Q400 283 437 281Q457 280 457.5 279.5Q458 279 457 271.5Q456 264 455 261Q447 235 424 225Q399 213 374 226Q357 234 347 253Q339 267 326 267Q317 267 310.5 261Q304 255 304 245Q304 240 309 231Q320 208 342 193Q360 181 382 177ZM457 331Q457 331 457 331L458 324H447Q414 325 387 329Q354 334 345 351Q343 355 343 365Q343 380 351 389Q362 401 387 400Q427 398 445 371Q455 356 457 331Z',
    'paper-plane': 'M248 115Q248 115 248 115Q450 39 456 38.5Q462 38 467 41Q480 47 480 62Q480 67 403.5 269Q327 471 325 474Q320 482 311 485Q302 488 294 483Q289 481 286.5 478Q284 475 253 403Q229 346 225.5 336Q222 326 224 321Q225 318 329 206.5Q433 95 434 93Q434 89 431 86Q428 83 425 84Q423 85 311.5 189Q200 293 197 294Q192 296 182 292.5Q172 289 115 264Q43 234 39 231Q31 223 32.5 211.5Q34 200 43 193Q45 192 248 115Z',
    'paper-plane-outline': 'M248 115 450 38 457 39Q464 39 468 41Q480 48 480 62Q480 67 403.5 269Q327 471 326 474Q322 480 314 484Q306 487 298 484.5Q290 482 285 476Q283 473 249 388L214 304L131 270Q47 236 43 233Q36 229 33 219Q29 203 42 194Q45 192 248 115ZM314 181Q339 157 359.5 136Q380 115 392 103Q404 91 404 91Q403 91 241 152Q79 213 79 214Q79 214 88.5 218Q98 222 114.5 228.5Q131 235 151 243L223 272ZM367 276Q367 276 367 276Q428 114 427.5 114Q427 114 336 204Q336 204 246 295L275 367Q283 387 290 403.5Q297 420 301 429.5Q305 439 305 438Q305 437 367 276Z',
    'reader-outline': 'M256 39Q358 38 372 39Q386 40 397 45Q405 49 413 57Q421 65 424.5 72.5Q428 80 430 86.5Q432 93 432 262Q432 431 430 437.5Q428 444 424.5 451.5Q421 459 413 467Q405 475 397 479Q386 485 372 485.5Q358 486 256 486Q154 486 140 485.5Q126 485 115 479Q107 475 99 467Q91 459 87.5 451.5Q84 444 82 437.5Q80 431 80 262Q80 93 82 86.5Q84 80 87.5 72.5Q91 65 99 57Q107 49 115 45Q123 41 128.5 40Q134 39 256 39ZM376 71Q370 70 255.5 70Q141 70 136 71Q116 76 113 97Q112 103 112 262Q112 421 113 427Q115 444 131 451L136 454H256H376L382 451Q397 443 399 427Q400 421 400 262Q400 103 399 97Q396 76 376 71ZM172 118Q175 118 257 118H340L344 120Q352 125 352 134Q352 143 344 148L341 150H256H171L168 148Q155 140 162 126Q165 120 172 118ZM169 200Q173 198 256 198Q339 198 343 200Q349 203 351 210Q353 216 350 222Q347 228 341 229Q338 230 256 230Q174 230 171 229Q165 228 162 222Q159 216 161 210Q163 203 169 200ZM169 280Q169 280 169 280Q172 278 215.5 278Q259 278 262 279Q272 283 272 294Q272 305 262 309Q259 310 215.5 310Q172 310 170 309Q160 305 160 294Q160 284 169 280Z',
    'stop': 'M109 88Q109 88 109 88Q114 86 255.5 86Q397 86 402 88Q424 93 430 114Q432 120 432 262Q432 404 430 410Q424 430 404 436Q398 438 256 438Q114 438 108 436Q88 430 82 410Q80 404 80 262Q80 120 82 114Q88 93 109 88Z',
    'help-circle-outline': 'M242 71Q261 69 284 72Q313 77 340 90Q395 116 424.5 169.5Q454 223 447 284Q441 333 413 373Q385 413 340 434Q285 462 224.5 451.5Q164 441 120 397Q98 375 84 347Q64 307 64 262Q64 217 84 177Q113 118 172 90Q203 75 242 71ZM279 104Q272 103 257 102.5Q242 102 235 103Q181 111 143 149Q105 187 98 239Q94 262 98 285Q107 347 156 386.5Q205 426 267 422Q320 418 359.5 384Q399 350 412 299Q419 270 414 239Q407 187 369 149Q331 111 279 104ZM243 151Q248 150 261 150.5Q274 151 279 152Q300 158 314 175Q327 191 326 213Q325 230 316.5 242.5Q308 255 287 270Q267 284 265 299Q264 311 257 314Q246 320 239 309Q232 298 243 276Q251 261 271 246Q290 233 295 224Q297 218 297 210Q297 202 295 198Q288 184 272 180Q267 179 258.5 178.5Q250 178 245 179Q225 183 217 201Q214 206 214 208Q214 215 208 220Q200 226 191 219Q184 212 188 198Q193 180 208.5 167Q224 154 243 151ZM241 336Q241 336 241 336Q251 331 261 337Q269 343 270 352Q270 361 265 367Q259 374 250 374Q242 374 237 368Q229 361 230.5 351Q232 341 241 336Z',
    'mic-outline': 'M247 55Q286 51 312 76Q331 95 335 122Q336 131 336 189.5Q336 248 335 257Q331 281 315.5 298.5Q300 316 277 323Q269 325 256 325Q238 325 222 318Q210 312 200 302Q184 287 178 263Q176 256 176 193.5Q176 131 177 124Q180 96 200 76.5Q220 57 247 55ZM268 88Q249 83 234 92Q220 98 214 111Q210 119 209 128.5Q208 138 208 189Q208 251 210 257Q212 268 221.5 278Q231 288 242 292Q255 296 268 292Q281 289 290.5 279Q300 269 302 257Q304 251 304 189.5Q304 128 302 122Q300 110 290 100Q280 90 268 88ZM122 200Q122 200 122 200Q136 193 143 208Q144 211 144 233Q144 273 157 297Q170 323 194 339Q218 355 247 357Q281 360 310.5 343.5Q340 327 356 297Q368 273 368 233Q368 211 369 208Q372 202 378 199Q385 197 391 200Q397 203 399 210Q400 213 400 236.5Q400 260 399 267Q393 301 373 329Q356 354 331 369Q306 384 280 388Q277 388 275 389Q275 389 272 389V414V438H296Q320 438 324 439Q333 441 335.5 450Q338 459 331 465Q328 468 324.5 469Q321 470 256 470Q191 470 187.5 469Q184 468 181 465Q174 459 176.5 450Q179 441 188 439Q192 438 216 438Q216 438 240 438V414V389H237Q235 388 232 388Q188 381 154.5 347.5Q121 314 113 267Q112 260 112 236.5Q112 213 113 210Q115 203 122 200Z',
    'search': 'M209 55Q250 52 285 66Q328 82 356.5 116.5Q385 151 394 195Q408 265 369 324L363 333L411 381Q449 420 455.5 427.5Q462 435 463 441Q464 450 458 459Q449 471 435 469Q429 468 421.5 461.5Q414 455 375 417L327 369L318 375Q287 396 248 402Q190 410 138 381Q86 352 63 298Q38 242 54 183Q69 130 112 94Q155 58 209 55ZM249 107Q249 107 249 107Q226 102 204 105Q162 112 133 143Q108 168 101 203Q95 228 100 252Q108 289 135 317Q161 343 199 351Q207 353 223 353Q239 353 247 351Q284 343 311 317Q337 290 345 254Q347 245 347 228.5Q347 212 345 203Q337 167 310.5 140.5Q284 114 249 107Z',
    'calendar-outline': 'M120 41Q125 37 131.5 38.5Q138 40 142 46Q144 49 144 60V70H256H368V60Q368 49 370 46Q375 38 384 38Q393 38 398 46Q400 49 400 59V70H414Q432 71 443 76Q470 89 478 119Q480 124 480.5 271.5Q481 419 480 428Q477 451 462 467Q446 483 423 486Q415 486 256 486Q97 486 89 486Q67 483 51 468Q35 451 32 428Q31 419 31.5 271.5Q32 124 34 119Q42 89 69 76Q80 71 98 70H112V59Q112 45 120 41ZM427 104Q422 102 256 102H89L84 104Q75 108 69 117Q64 125 64 142V150H256H448V141Q448 132 447 127Q443 110 427 104ZM448 306V182H256H64V306V430L67 435Q72 446 83 451L88 454H256H424L429 451Q440 446 445 435L448 430ZM289 215Q291 214 297.5 214.5Q304 215 307 217Q320 224 320 238Q320 250 310 257.5Q300 265 288 261Q279 258 275 249Q270 240 274 230Q278 219 289 215ZM384 216Q393 218 397.5 227Q402 236 399 244Q394 260 378 262Q363 263 355.5 250.5Q348 238 355 226Q359 220 367 216Q375 212 384 216ZM126 296Q136 292 147 297Q158 302 159.5 314.5Q161 327 152 335Q146 342 136 342Q121 342 114 328Q110 318 114 309Q118 300 126 296ZM206 296Q210 294 217 295Q232 295 238 308Q242 316 239 326Q236 335 227 339.5Q218 344 210 341Q194 336 192.5 320Q191 304 206 296ZM288 296Q291 295 296 294Q306 294 314 302Q323 312 319 324.5Q315 337 302 341Q291 344 281.5 337Q272 330 272 318Q272 302 288 296ZM365 297Q382 289 394 302Q400 309 400 318Q400 328 393 335Q386 342 376 342Q366 342 360 335Q351 327 352.5 314.5Q354 302 365 297ZM131 375Q142 372 151 379.5Q160 387 160 398Q160 413 146.5 419.5Q133 426 121 416Q109 406 113 392Q117 377 131 375ZM210 375Q218 373 227 377.5Q236 382 239 390Q242 400 238 408Q234 416 227 419Q219 423 210 421Q198 418 194 406Q190 396 194.5 387Q199 378 210 375ZM290 375Q290 375 290 375Q301 372 310 378.5Q319 385 320 396Q321 416 302 421Q291 424 282 417.5Q273 411 272 400Q271 380 290 375Z',
    'checkmark': 'M411 119Q411 119 411 119Q416 117 420 119Q428 121 431 129Q434 137 429.5 143Q425 149 313 276.5Q201 404 199 404Q194 407 188 405Q184 404 133.5 353.5Q83 303 81 301Q77 292 83 285Q91 274 103 280Q105 281 148 324Q148 324 191 367L193 364Q195 362 299.5 242.5Q404 123 406 121.5Q408 120 411 119Z',
    'share-outline': 'M248 40Q256 35 265 41Q268 43 308.5 83.5Q349 124 350 127Q354 134 350 141.5Q346 149 338 150Q333 151 328 147Q323 143 300 120L272 93V211Q272 329 271 333Q267 343 256 343Q245 343 241 333Q240 329 240 211V93L212 120Q189 143 184 147Q179 151 174 150Q166 149 162 141.5Q158 134 162 127Q163 124 204 83Q245 42 248 40ZM128 183Q128 183 128 183Q134 182 157 182Q177 182 181 183Q185 184 189 189Q192 192 192 198Q192 204 189 207Q185 212 180.5 213Q176 214 155 214Q129 215 125 217Q118 221 114 229Q112 233 112 334Q112 334 112 436L114 440Q118 447 126 452Q126 452 129 454H256H383L386 452Q394 447 398 440Q398 440 400 436V334V232L397 227Q392 218 383 215Q380 214 356.5 214Q333 214 329.5 212Q326 210 323 207Q320 204 320 198Q320 192 323 189Q327 184 331.5 183Q336 182 359 182Q386 182 393 185Q419 193 429 219Q429 219 431 226L432 331Q432 419 431.5 432.5Q431 446 426 455Q415 477 390 484Q384 486 256 486Q128 486 122 484Q90 475 82 444Q80 438 80 334Q80 230 81 226Q85 209 98.5 197Q112 185 128 183Z',
    'ellipsis-horizontal': 'M84 216Q97 212 111 216Q127 221 137 237Q153 262 137 287Q122 310 96 310Q70 310 55.5 287.5Q41 265 53 241Q63 221 84 216ZM246 215Q259 212 272 217Q297 226 302.5 251.5Q308 277 290 296Q275 310 256 310Q237 310 222.5 296Q208 282 208 262Q208 245 219 232Q230 219 246 215ZM404 216Q404 216 404 216Q417 212 431 216Q447 221 457 237Q473 262 457 287Q442 310 416 310Q390 310 375.5 287.5Q361 265 373 241Q383 221 404 216Z',
    'copy-outline': 'M222 39H343L349 41Q368 47 380 61Q399 80 400 108V118H410Q426 119 440 126Q468 140 477 170Q481 183 480 309V423L478 430Q473 449 460 463Q445 478 424 484L417 486H303Q177 487 164 483Q150 479 139 469Q114 448 112 416V406H102Q85 405 73 399Q47 386 37 361Q33 350 32.5 336.5Q32 323 32 227Q32 129 32.5 114.5Q33 100 38 89Q46 66 68 52Q82 43 94 40Q99 39 100.5 39Q102 39 222 39ZM336 71Q332 70 219.5 70Q107 70 102 71Q89 73 78 84.5Q67 96 65 109Q64 114 64 226Q64 338 65 342Q68 359 83 368Q92 374 105 374H112V277V180L114 173Q125 137 158 123Q168 119 180 118.5Q192 118 271 118H368V111Q368 93 355 81Q347 73 336 71ZM418 152Q418 152 418 152Q412 150 296 150Q180 150 174 152Q151 158 146 181Q144 186 144 302Q144 397 144.5 411.5Q145 426 149 433Q154 443 165 449Q168 451 174 452.5Q180 454 295.5 454Q411 454 416 453Q427 451 436 441.5Q445 432 447 421Q448 416 448 301.5Q448 187 447 182Q445 172 436.5 163Q428 154 418 152Z',
    'arrow-up': 'M249 83Q249 83 249 83Q258 80 267 85Q271 87 345.5 162Q420 237 422 242Q424 247 424 250Q424 258 418 265Q408 278 392 273Q388 271 334.5 218Q281 165 280.5 165Q280 165 280 295Q280 295 279 425L277 429Q273 437 264 440Q256 443 248 440Q239 437 235 429Q235 429 233 425L232 294V163L178 217Q124 271 120 273Q104 278 94 265Q88 258 88 250Q88 247 89.5 242Q91 237 165.5 162.5Q240 88 243 86Q246 84 249 83Z',
    'albums-outline': 'M140 71Q141 70 257 70H374L377 73Q383 78 384 84Q385 98 371 101Q367 102 256 102Q145 102 141 101Q129 99 128.5 87Q128 75 140 71ZM108 118Q111 118 257 118H404L408 120Q416 125 416 134Q416 143 408 148L405 150H256H107L104 148Q91 140 98 126Q101 120 108 118ZM80 168Q85 167 255.5 166.5Q426 166 431 168Q443 171 452 181Q461 191 463 203Q464 208 464 310Q464 394 463.5 408Q463 422 459 429Q453 443 439 450Q433 452 429 453Q424 454 256 454Q88 454 83 453Q79 452 73 450Q59 443 53 429Q49 422 48.5 408Q48 394 48 310Q48 208 49 203Q51 191 60 181Q69 171 80 168ZM425 200Q425 200 425 200Q422 198 256 198Q90 198 87 199.5Q84 201 82.5 203.5Q81 206 80 309Q80 309 80 413L82 416Q84 418 86 420Q86 420 89 422H256H423L426 420Q428 418 430 416Q430 416 432 413V309Q431 206 429.5 203.5Q428 201 425 200Z',
    'create-outline': 'M446 54Q450 53 457 57Q467 63 463 75Q462 79 454 87Q445 96 441.5 96Q438 96 430 88Q421 79 423 74Q424 71 432 63.5Q440 56 443 55Q445 54 446 54ZM309 186 402 94H406Q410 94 416 100Q426 110 424 115Q423 118 331 210L239 301L226 305Q213 310 211 310Q207 309 212 292L217 278ZM97 119Q97 119 97 119Q102 118 189 118Q276 118 279 120Q288 125 288 134Q288 143 279 148Q276 150 186.5 150.5Q97 151 94 152Q86 156 82 163Q82 163 81 167V294V421L82 425Q87 432 95 436Q99 438 224 438Q349 438 353 436Q361 432 366 425Q366 425 367 421L368 323V226L370 222Q374 216 381.5 214.5Q389 213 394 218Q399 223 399.5 233.5Q400 244 400 326Q400 326 400 425L398 430Q388 459 360 468Q360 468 354 470H224H94L88 468Q72 463 61 449Q54 441 50 430Q50 430 48 424V294V164L50 158Q54 147 61 139Q75 121 97 119Z',
    'person': 'M236 40Q243 39 255 39Q267 39 275 40Q305 45 327 65.5Q349 86 357 115Q364 145 355.5 176.5Q347 208 325 230Q314 242 301 249Q260 274 216 252Q191 239 174 214Q152 181 152 142Q152 123 158 107Q167 81 188 63Q209 45 236 40ZM230 295Q230 295 230 295Q237 295 255 295Q273 295 281 295Q354 303 403 344Q452 385 463 444Q465 452 464 458Q460 481 437 485Q432 486 256 486Q80 486 75 485Q52 481 48 458Q47 449 53 429Q64 389 93.5 358.5Q123 328 166 311Q197 299 230 295Z',
    'refresh-outline': 'M254 48Q254 48 254 48Q258 47 264 50Q266 51 308.5 93.5Q351 136 351.5 140Q352 144 352 145Q352 146 351.5 148.5Q351 151 308 194Q265 237 262 239Q256 241 250 239Q240 235 240 224Q240 219 245 213Q250 207 271 186Q280 177 286 171Q292 165 295 161.5Q298 158 298 158Q297 157 273 156Q239 156 221 161Q185 170 157.5 196Q130 222 119 257Q105 302 119 344Q134 389 171.5 416.5Q209 444 256 444Q303 444 341 416Q379 388 393 343Q398 327 399 308Q400 296 402 292Q404 288 410 285Q416 283 422 285Q432 290 432 304Q432 328 423 355Q410 394 380.5 423.5Q351 453 312 467Q256 485 200 467Q152 451 120 412Q88 373 81 323Q79 301 81 280Q87 235 112.5 198.5Q138 162 179 142Q204 130 231 126Q240 124 263 124Q286 124 290 125Q290 125 295 126L268 99Q247 78 243.5 73Q240 68 240 63Q240 59 243.5 54.5Q247 50 251 49Q253 49 254 48Z',
    'flashlight': 'M320 40Q326 38 334.5 38.5Q343 39 349 42Q355 45 414.5 104Q474 163 476 169Q488 195 463 221Q458 226 454 226Q452 226 441 216Q430 206 371 147Q312 87 302 76.5Q292 66 292 64Q292 60 298 54Q309 44 320 40ZM266 92Q268 91 269.5 91Q271 91 349 169Q427 247 427 249Q426 253 412 258Q393 265 365 267Q349 269 339 275Q334 278 234.5 377.5Q135 477 131 479Q127 481 121 483Q94 492 69 472Q52 458 43 445Q22 414 40 386Q43 381 141.5 282Q240 183 244 178Q250 167 250 160Q250 137 257 114Q263 94 266 92ZM234 276Q234 276 234 276Q227 272 219 274Q211 277 207 285Q203 293 207 301Q210 308 216 311Q226 316 235 310Q244 304 244 293Q244 281 234 276Z',
    'camera': 'M256 86Q298 86 306.5 86.5Q315 87 322 91Q329 95 334 100.5Q339 106 350 124Q364 146 367 148L370 150H406Q442 151 447 153Q471 161 478 185L480 191V294V397L478 403Q469 431 442 437Q437 438 256 438Q75 438 70 437Q43 431 34 403L32 397V294V191L34 185Q39 170 50.5 161Q62 152 76 150H83L84 144Q85 134 91 129L94 127L111 126Q127 126 131 128Q139 132 140 144Q140 148 140.5 149Q141 150 142 150Q147 148 161 125Q179 97 189 91Q194 89 199 87.5Q204 86 256 86ZM276 184Q260 181 246 183Q216 186 193.5 205.5Q171 225 163 255Q161 262 161 278Q161 294 163 302Q172 334 197.5 354Q223 374 256 374Q289 374 314.5 354Q340 334 349 302Q351 294 351 278Q351 257 344 241Q336 220 317.5 204.5Q299 189 276 184ZM243 215Q243 215 243 215Q258 212 274 217Q308 227 318 262Q323 279 318 295Q313 311 301 323Q293 331 285 335Q271 342 256 342Q241 342 227 335Q219 331 211 323Q199 311 194 295Q189 279 194 262Q204 224 243 215Z',
  };

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (name, size = '') => `<svg class="p-i${size ? ` p-i--${size}` : ''}" viewBox="0 0 512 512"><path d="${ICONS[name]}"/></svg>`;
  const orb = (cls = '', style = '') => `<span class="p-orb ${cls}"${style ? ` style="${style}"` : ''}><span class="p-orb__face"><i></i><i></i><b></b></span></span>`;
  const round = (name, cls = '') => `<span class="p-round ${cls}">${icon(name, '22')}</span>`;

  // ---------- The app's screens ----------

  const DECK = { text: 'Send Priya the deck', icon: 'mic-outline', meta: 'Meeting', chip: 'Today', now: true };
  const VENUE = { text: 'Book the offsite venue', icon: 'mic-outline', meta: 'Meeting', chip: 'Today', now: true };
  const CALL = { text: 'Set up a call with Priya', icon: 'mic-outline', meta: 'Weekly sync', chip: 'Thu' };
  const SYNC = { title: 'Weekly sync', when: 'Today, 9:42 AM · 48 min', points: ['Beta moves to the 15th', 'Josh drafts the release notes by Thursday'] };
  const PRIYA = { title: 'Call with Priya', when: 'Yesterday, 4:05 PM · 21 min', points: ['Priya starts on the 3rd', 'She wants the deck before Thursday'] };
  const NEXT = { icon: 'calendar-outline', title: 'Weekly sync', at: 'At 9:42 AM · Calendar' };

  const todo = (t) => `<div class="p-todo${t.fresh ? ' is-new' : ''}" data-todo="${t.text}"><span class="p-check">${icon('checkmark')}</span><div class="p-todo__text"><span class="p-head">${t.text}</span><div class="p-todo__meta p-cap">${icon(t.icon, '14')}${t.meta}</div></div><span class="p-chip${t.now ? ' p-chip--now' : ''}">${t.chip}</span></div>`;

  const home = ({ hello = 'Good morning,', next = NEXT, note = PRIYA, todos = [DECK, VENUE], recording = '' } = {}) => `
    <div class="p-scroll">
      <div class="p-top"><div><p class="p-large">${hello}</p><p class="p-name">Alex</p></div><div class="p-top__acts"><span class="p-bare">${icon('search', '22')}</span><span class="p-avatar">A</span></div></div>
      ${next ? `<p class="p-title p-sect">Coming up</p><div class="p-card p-next" data-next><span class="p-next__bed">${icon(next.icon)}</span><div><p class="p-head">${next.title}</p><p class="p-foot">${next.at}</p></div></div>` : ''}
      <div class="p-tabs"><span class="p-title3 is-on">Recent</span><span class="p-title3">More</span></div>
      <div class="p-group p-label" style="margin-top:calc(20 * var(--u))"><span>Recent note</span></div>
      <div class="p-card p-latest" data-note><div class="p-latest__row"><p class="p-title3">${note.title}</p>${icon('chevron-forward', '16 p-3')}</div><p class="p-foot">${note.when}</p><ul class="p-dots p-sub">${note.points.map((x) => `<li>${x}</li>`).join('')}</ul><div class="p-acts p-foot"><span>${icon('paper-plane-outline', '14')}Send to a friend</span><span>${icon('share-outline', '14')}Send to AI</span></div></div>
      <div class="p-group p-label" style="margin-top:calc(28 * var(--u))"><span>Today</span><span data-count>${todos.length}</span></div>
      <div class="p-card p-todos">${todos.map(todo).join('')}</div>
    </div>
    <div class="p-foot-fade"></div>
    <div class="p-rec${recording ? ' is-on' : ''}" data-rec>${orb('p-orb--glow')}<span class="p-cap">${recording}</span></div>
    <div class="p-tabbar"><span class="is-on">${icon('home')}Home</span><span>${icon('time-outline')}History</span><span>${icon('people-outline')}Social</span><span>${orb('p-tabbar__orb', '--s:calc(24 * var(--u))')}Onvoice</span></div>`;

  const live = ({ clock = 0 } = {}) => `
    <div class="p-talk"></div>
    <div class="p-hush">${orb('p-orb--glow')}<div><p class="p-hero">I’m <em>listening</em></p><p class="p-body">Your words appear here as you speak.</p></div></div>
    <div class="p-bar"><span class="p-round p-round--wide" data-fold>${icon('chevron-down', '16')}Home</span>${round('text')}</div>
    <div class="p-under"><span class="p-send is-off">${icon('paper-plane', '16')}Send the latest part</span>
      <div class="p-panel">
        <div class="p-asked"><div><div class="p-asked__in"><p class="p-asked__q p-foot" style="color:var(--teal-ink)">${icon('help-circle-outline', '16')}<span></span></p><p class="p-asked__a p-foot"></p><span class="p-undo p-strong">Undo</span></div></div></div>
        <div class="p-voice p-foot"><i></i><span>Say “hey Onvoice” to ask or do something</span><b>End</b></div>
        <div class="p-hear"><p class="p-foot"><span>Listening · <span data-clock="${clock}">${mmss(clock)}</span></span></p><div class="p-wave">${'<i></i>'.repeat(26)}</div></div>
        <div class="p-keys"><span>${icon('reader-outline', '22')}</span><span data-stop>${icon('stop', '16')}Stop</span></div>
      </div></div>`;

  const bar = (right) => `<div class="p-bar p-bar--detail"><div>${round('chevron-back')}${round('home-outline')}</div><div>${right}</div></div>`;

  const note = ({ waiting = false } = {}) => `
    <div class="p-scroll p-scroll--detail"><div class="p-page${waiting ? '' : ' p-in'}">
      <div class="p-page__title" style="--k:0"><p class="p-large">Weekly sync</p><p class="p-sub">Today, 9:42 AM · 48 min</p></div>
      <div class="p-card p-pad" style="--k:1"><p class="p-body">Beta moves to the 15th so Priya can review it first. Josh owns the release notes.</p><ul class="p-dots p-dots--ink p-body"><li>Josh drafts the release notes by Thursday</li><li>Two offsite venues to compare before Friday</li></ul></div>
      <div class="p-with" style="--k:2">${orb()}<div><p class="p-strong">Talk with this recording</p><p class="p-foot">Ask anything that was said</p></div><span>${icon('arrow-up', '16')}</span></div>
      <p class="p-title" style="--k:3;margin-top:calc(12 * var(--u))">Next steps</p>
      <div class="p-card p-todos" style="--k:4">${todo({ ...CALL, icon: 'calendar-outline', meta: 'Added to your to-dos' })}${todo({ text: 'Draft the release notes', icon: 'person', meta: 'For Josh', chip: 'Thu' })}</div>
    </div></div>
    ${bar(`${round('paper-plane-outline')}<span class="p-round p-round--wide">Send to AI</span>${round('ellipsis-horizontal')}`)}`;

  const page = (title, when, body, from = 'Weekly sync') => `
    <div class="p-scroll p-scroll--detail"><div class="p-page"><div class="p-page__title"><p class="p-large">${title}</p><p class="p-sub">${when}</p><p class="p-from">${icon('mic-outline', '16')}From “${from}”${icon('chevron-forward', '14 p-3')}</p></div>${body}</div></div>
    ${bar(`${round('copy-outline')}${round('share-outline')}${round('ellipsis-horizontal')}`)}`;

  const DECIDED = [['Beta', 'Moves to the 15th, so Priya can review it first.'], ['Release notes', 'Josh drafts them by Thursday.'], ['Offsite', 'Two venues to compare before Friday.']];
  const STUDY = [['Wednesday', 'Ana and Leo split problem set 4.'], ['Thursday', 'Everyone brings two practice questions.'], ['Before the exam', 'One last review, at 7 in the library.']];
  const doc = (rows) => `<div class="p-doc p-in p-body">${rows.map(([b, t], i) => `<p style="--k:${i * 3 + 3}"><b>${b}:</b> ${t}</p>`).join('')}</div>`;
  const chart = () => `<div class="p-in"><p class="p-large" style="--k:2">6 h 40 min</p><p class="p-sub" style="--k:3">recorded this week, most on Tuesday</p><div class="p-plot p-cap" style="--k:2">${[['M', 0.45], ['T', 1], ['W', 0.62], ['T', 0.8], ['F', 0.38], ['S', 0.12], ['S', 0.06]].map(([d, v], i) => `<span class="${v === 1 ? 'is-top' : ''}" style="--v:${v};--k:${i}"><i></i>${d}</span>`).join('')}</div></div>`;

  const reply = () => `
    <div class="p-scroll" style="padding-top:calc(84 * var(--u))"><div class="p-page p-in">
      <div class="p-page__title" style="--k:0"><p class="p-foot">Claude · 10:24 AM</p><p class="p-title3">Draft a follow-up to Priya about the deck</p></div>
      <div class="p-card p-pad p-body" style="--k:2"><p>Hi Priya,</p><p>Josh is sending the deck over, so you’ll have it before Thursday’s call. If you want anything changed, tell us and we’ll fix it before then.</p><p>Thanks, Alex</p></div>
      <span class="p-btn p-btn--2" style="--k:3">Copy answer</span><span class="p-btn p-btn--2" style="--k:4">Send to a friend</span><span class="p-btn" style="--k:5">Done</span>
    </div></div>
    <div class="p-bar"><div>${round('chevron-down')}</div></div>`;

  const chat = () => `
    <div class="p-chat"></div>
    ${bar(`${round('create-outline')}`)}
    <div class="p-compose"><p>Ask your history</p><div><span>${icon('albums-outline', '14')}6 recordings</span><b>${icon('arrow-up')}</b></div></div>`;

  const draft = () => `
    <div class="p-scroll" style="padding-top:calc(36 * var(--u))"><div class="p-page p-in">
      <div class="p-page__title" style="--k:0"><p class="p-title">Bio</p><p class="p-sub">Started at 4:30 PM</p></div>
      <p class="p-sub" style="--k:1">A short note to Dr. Okafor. Change anything you like; it only goes when you send it from Mail.</p>
      <div style="--k:2"><p class="p-foot" style="margin-bottom:calc(6 * var(--u))">Subject</p><p class="p-field p-body">Missing Bio today</p></div>
      <div style="--k:3"><p class="p-foot" style="margin-bottom:calc(6 * var(--u))">Message</p><p class="p-field p-body">Hi Dr. Okafor, I’m sick today and won’t make it to Bio. I’ll catch up on what I missed. Thanks, Alex</p></div>
      <span class="p-btn" style="--k:4">Open in Mail</span><span class="p-btn p-btn--2" style="--k:5">Copy</span>
    </div></div>`;

  const activity = (arrive) => `<div class="p-live${arrive ? ' p-live--arrive' : ''}"><div class="p-live__top"><span>Listening</span><p class="p-head">Onvoice</p></div><div class="p-live__row"><p>Onvoice is listening.</p><div class="p-wave">${'<i></i>'.repeat(12)}</div></div></div>`;
  const alert = (title, body) => `<div class="p-note p-note--arrive"><span class="p-app">${orb()}</span><b>${title}</b><time>now</time><p>${body}</p></div>`;
  const lock = (time, stack = '') => `
    <p class="p-lock__date">Tuesday, March 10</p><p class="p-lock__time">${time}</p>
    <div class="p-lock__stack">${stack}</div>
    <div class="p-lock__keys"><span>${icon('flashlight')}</span><span>${icon('camera')}</span></div>`;

  const SCREENS = {
    home: { html: home },
    live: { html: live, sheet: true },
    note: { html: note },
    reply: { html: reply, sheet: true },
    draft: { html: draft, sheet: true },
    chat: { html: chat },
    page: { html: (a) => page(...a) },
    lock: { html: (a) => lock(...a), cls: 'p-lock', light: true, locked: true },
  };

  function mmss(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }

  const STATUS = '<span class="p-time">9:41</span><span class="p-bars"><svg viewBox="0 0 19 12"><rect y="7.6" width="3.2" height="4.4" rx="1"/><rect x="5.1" y="5.2" width="3.2" height="6.8" rx="1"/><rect x="10.2" y="2.6" width="3.2" height="9.4" rx="1"/><rect x="15.3" width="3.2" height="12" rx="1"/></svg><svg viewBox="0 0 17 12"><path d="M8.5 2.4c2.4 0 4.6.9 6.2 2.5.1.1.3.1.4 0l1.2-1.2a.3.3 0 0 0 0-.5A11.2 11.2 0 0 0 8.500 0 11.200 11.200 0 0 0 .7 3.200a.3.3 0 0 0 0 .5l1.200 1.200c.1.1.3.1.4 0a8.900 8.900 0 0 1 6.200-2.500Zm0 3.900c1.300 0 2.500.5 3.500 1.400.1.1.3.1.4 0l1.200-1.200a.3.300 0 0 0 0-.5 7.400 7.400 0 0 0-10.200 0 .3.300 0 0 0 0 .5l1.200 1.200c.1.1.3.1.4 0 1-.9 2.200-1.400 3.500-1.400Zm2.300 2.700c.2.1.2.3 0 .4l-2.100 2.200a.3.300 0 0 1-.5 0L6.200 9.400c-.2-.1-.2-.3 0-.4a3.500 3.500 0 0 1 4.600 0Z"/></svg><svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.600" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.300"/><path d="M25 4.500v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2Z" opacity=".45"/></svg></span>';

  // ---------- The phone ----------

  const CANCELLED = Symbol('cancelled');

  class Phone {
    constructor(host) {
      this.host = host;
      this.run = 0;
      this.awake = false;
      this.sleepers = new Set();
      host.innerHTML = `<div class="iph__body"><div class="iph__screen"><div class="p-stage"></div><div class="p-status">${STATUS}</div><span class="p-island"></span><span class="p-homebar"></span><span class="p-tap"></span></div></div>`;
      if (still) host.classList.add('is-still');
      const q = (s) => host.querySelector(s);
      this.screen = q('.iph__screen');
      this.stage = q('.p-stage');
      this.status = q('.p-status');
      this.homebar = q('.p-homebar');
      this.finger = q('.p-tap');
      this.stack = [];
      this.loud = 0;
      this.tick = 0;
    }

    // Time only passes while the phone can be seen.
    wake(on) {
      if (on === this.awake) return;
      this.awake = on;
      if (this.onwake) this.onwake(on);
      this.host.classList.toggle('is-awake', on || still);
      for (const s of this.sleepers) (on ? s.resume : s.hold)();
      if (on && !still) this.beat = setInterval(() => this.pulse(), 100);
      else clearInterval(this.beat);
    }

    wait(ms) {
      const run = this.run;
      if (this.dry) { this.spent += ms; return Promise.resolve(); }
      if (still) return run === this.run ? Promise.resolve() : Promise.reject(CANCELLED);
      return new Promise((resolve, reject) => {
        let left = ms;
        let from = 0;
        let timer = 0;
        const s = {
          resume: () => { from = performance.now(); timer = setTimeout(s.end, left); },
          hold: () => { clearTimeout(timer); left = Math.max(0, left - (performance.now() - from)); },
          end: () => { clearTimeout(timer); this.sleepers.delete(s); if (run === this.run) resolve(); else reject(CANCELLED); },
        };
        this.sleepers.add(s);
        if (this.awake) s.resume();
      });
    }

    // Where a looping scene stops for someone who asked for less motion.
    rest() { if (still) throw CANCELLED; }

    async play(scene, loop = false) {
      this.run += 1;
      const run = this.run;
      [...this.sleepers].forEach((s) => s.end());
      try {
        do {
          await scene(this);
          if (run !== this.run) return false;
        } while (loop && !still);
        return true;
      } catch (e) {
        if (e !== CANCELLED) throw e;
        return false;
      }
    }

    // The waveform and the recording's clock.
    pulse() {
      this.tick += 1;
      const t = this.tick;
      this.loud = Math.max(0, this.loud - 0.16);
      this.host.querySelectorAll('.p-wave').forEach((w) => {
        const quiet = w.closest('.p-live') ? 0.55 + 0.45 * Math.sin(t * 0.21) : this.loud;
        const level = 0.2 + 0.8 * quiet * Math.abs(Math.sin(t * 1.7) * 0.6 + Math.cos(t * 0.83) * 0.5);
        w.levels = [...(w.levels || Array(w.children.length).fill(0.2)), Math.min(1, level)].slice(1);
        w.levels.forEach((v, i) => { w.children[i].style.transform = `scaleY(${v.toFixed(2)})`; });
      });
      if (t % 10) return;
      this.host.querySelectorAll('[data-clock]').forEach((c) => {
        c.dataset.clock = String(Number(c.dataset.clock) + 1);
        c.textContent = mmss(Number(c.dataset.clock));
      });
    }

    get top() { return this.stack[this.stack.length - 1]; }
    $(sel) { return this.top.el.querySelector(sel); }
    get u() { return this.screen.offsetWidth / 402; }

    chrome() {
      const { def, args } = this.top;
      const light = def.light || def.sheet;
      this.status.classList.toggle('is-light', !!light);
      this.status.classList.toggle('is-timeless', !!def.locked);
      this.homebar.classList.toggle('is-light', !!def.light);
      this.host.classList.toggle('is-mic', this.stack.some((s) => s.name === 'live'));
      this.stage.style.background = def.sheet ? '#000' : '';
      return args;
    }

    make(name, args) {
      const def = SCREENS[name];
      const el = document.createElement('div');
      el.className = `p-screen${def.sheet ? ' p-screen--sheet' : ''}${def.cls ? ` ${def.cls}` : ''}`;
      el.innerHTML = `${def.html(args)}<span class="p-dim"></span>`;
      return { name, def, args, el };
    }

    // Start on a screen, nothing under it.
    cut(name, args, time = '9:41') {
      this.stack = [this.make(name, args)];
      this.stage.replaceChildren(this.top.el);
      this.time(time);
      this.chrome();
    }

    // Straight to a live recording that's already under way, over Home.
    cutLive({ lines = [], clock = 252, time = '9:41', under = {} } = {}) {
      this.cut('home', { recording: mmss(clock), ...under }, time);
      const below = this.top.el;
      this.stack.push(this.make('live', { clock }));
      this.stage.appendChild(this.top.el);
      below.classList.add('is-behind');
      if (lines.length) this.begin();
      const talk = this.$('.p-talk');
      lines.forEach((l) => { talk.insertAdjacentHTML('beforeend', `<p>${l}</p>`); });
      this.settle();
      this.chrome();
    }

    time(t) { this.status.firstElementChild.textContent = t; }

    async go(name, args) {
      const under = this.top;
      const next = this.make(name, args);
      const sheet = next.def.sheet;
      next.el.classList.add(next.def.locked ? 'from-fade' : sheet ? 'from-sheet' : 'from-push');
      this.stack.push(next);
      this.stage.appendChild(next.el);
      void next.el.offsetWidth;
      next.el.className = next.el.className.replace(/ from-\w+/, '');
      if (!next.def.locked) under.el.classList.add(sheet ? 'is-behind' : 'is-under');
      this.chrome();
      await this.wait(640);
    }

    async back(redraw) {
      const gone = this.stack.pop();
      if (redraw) {
        const fresh = this.make(this.top.name, redraw);
        fresh.el.className += gone.def.sheet ? ' is-behind' : ' is-under';
        this.top.el.replaceWith(fresh.el);
        this.stack[this.stack.length - 1] = fresh;
        void fresh.el.offsetWidth;
      }
      gone.el.classList.add(gone.def.sheet ? 'from-sheet' : 'from-push');
      this.top.el.classList.remove('is-behind', 'is-under');
      this.chrome();
      await this.wait(640);
      gone.el.remove();
    }

    async tap(sel) {
      const el = this.$(sel);
      const a = this.screen.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      this.finger.style.left = `${b.left - a.left + b.width / 2}px`;
      this.finger.style.top = `${b.top - a.top + b.height / 2}px`;
      this.finger.classList.remove('is-on');
      void this.finger.offsetWidth;
      this.finger.classList.add('is-on');
      await this.wait(300);
      el.classList.add('is-pressed');
      await this.wait(160);
      el.classList.remove('is-pressed');
      await this.wait(60);
    }

    async scroll(points) {
      this.$('.p-scroll').style.transform = `translateY(${-points * this.u}px)`;
      await this.wait(900);
    }

    // ---------- Speech ----------

    begin() {
      this.$('.p-hush').classList.add('is-off');
      this.$('.p-send').classList.remove('is-off');
    }

    // Keep the newest line just above the controls.
    settle() {
      const talk = this.$('.p-talk');
      const room = this.$('.p-under').offsetTop - 22 * this.u;
      talk.style.transform = `translateY(${Math.min(0, room - talk.offsetHeight)}px)`;
    }

    async say(text, { pace = 1 } = {}) {
      this.begin();
      const p = this.$('.p-talk').appendChild(document.createElement('p'));
      const spoken = [];
      const words = text.split(' ');
      const at = words.findIndex((w, i) => /^hey$/i.test(w) && /^onvoice/i.test(words[i + 1] || ''));
      let bed = null;
      for (let i = 0; i < words.length; i++) {
        const wake = at >= 0 && (i === at || i === at + 1);
        if (wake && !bed) { if (i) p.append(' '); bed = p.appendChild(document.createElement('span')); bed.className = 'is-wake'; }
        const into = wake ? bed : p;
        if (i && !(wake && i === at)) into.append(' ');
        const w = into.appendChild(document.createElement('span'));
        w.textContent = words[i];
        w.className = 'is-tail';
        spoken.push(w);
        if (spoken.length > 3) spoken[spoken.length - 4].className = '';
        this.loud = 1;
        this.settle();
        if (wake && i === at + 1) this.voice('Hearing your request…', 'lit');
        await this.wait((/[.,?]$/.test(words[i]) ? 340 : 165) * pace);
      }
      await this.wait(260 * pace);
      spoken.forEach((w) => { w.className = ''; });
    }

    voice(text, tone = '') {
      const v = this.$('.p-voice');
      v.className = `p-voice p-foot${tone ? ' is-lit' : ''}${tone === 'open' ? ' is-open' : ''}`;
      v.children[1].textContent = text;
    }

    // A request, spoken, and what Onvoice did about it, in the words the app uses.
    async ask(text, { q, a, undo = false, think = 900 } = {}) {
      if (!/hey onvoice/i.test(text)) this.voice('Hearing your request…', 'lit');
      await this.say(text);
      const asked = this.$('.p-asked');
      const answer = this.$('.p-asked__a');
      this.$('.p-undo').classList.remove('is-on');
      this.$('.p-asked__q span').textContent = q;
      answer.className = 'p-asked__a p-foot';
      answer.textContent = 'Thinking…';
      asked.classList.add('is-on');
      this.voice('Thinking…', 'lit');
      this.follow();
      await this.wait(think);
      answer.className = 'p-asked__a p-foot is-done';
      answer.textContent = a;
      if (undo) this.$('.p-undo').classList.add('is-on');
      this.voice('Voice mode on: just talk, no “hey Onvoice”', 'open');
      this.follow();
      await this.wait(500);
    }

    // The card grows over half a second; the words stay above it all the way up.
    follow() {
      if (still || this.dry) { this.settle(); return; }
      const until = performance.now() + 560;
      const el = this.top.el;
      const step = () => {
        if (this.top.el !== el) return;
        this.settle();
        if (performance.now() < until) requestAnimationFrame(step);
      };
      step();
    }

    // ---------- To-dos and the history chat ----------

    async check(text) {
      const row = this.$(`[data-todo="${text}"]`);
      await this.wait(350);
      row.classList.add('is-done');
      await this.wait(600);
    }

    async type(text) {
      const box = this.$('.p-compose p');
      box.className = 'is-typed';
      if (still || this.dry) box.textContent = text;
      else for (let i = 1; i <= text.length; i++) { box.textContent = text.slice(0, i); await this.wait(34); }
      this.$('.p-compose').classList.add('is-ready');
      await this.wait(420);
    }

    async question(text, paras, sources) {
      const chat = this.$('.p-chat');
      await this.type(text);
      await this.tap('.p-compose b');
      const box = this.$('.p-compose p');
      box.className = '';
      box.textContent = 'Ask your history';
      this.$('.p-compose').classList.remove('is-ready');
      chat.insertAdjacentHTML('beforeend', `<p class="p-bubble enter">${text}</p>`);
      await this.wait(350);
      const waiting = document.createElement('p');
      waiting.className = 'p-wait p-foot enter';
      waiting.innerHTML = `${orb()}Reading all 6 recordings…`;
      chat.appendChild(waiting);
      await this.wait(1300);
      waiting.remove();
      const answer = chat.appendChild(document.createElement('div'));
      answer.className = 'p-reply';
      for (const para of paras) {
        const p = answer.appendChild(document.createElement('p'));
        for (const bit of para.split(' ')) {
          p.insertAdjacentHTML('beforeend', `${p.childNodes.length ? ' ' : ''}${bit.replace(/\*(.+?)\*/, '<b>$1</b>').replace(/~/g, ' ')}`);
          await this.wait(46);
        }
      }
      answer.insertAdjacentHTML('beforeend', `<div class="p-srcs enter">${sources.map(([t, d]) => `<span>${icon('mic-outline', '14')}${t}<i class="p-3" style="font-style:normal">${d}</i></span>`).join('')}</div><div class="p-tools enter">${icon('copy-outline')}${icon('share-outline')}${icon('refresh-outline')}</div><div class="p-sign enter">${orb()}<span class="p-cap">Onvoice is AI and can make mistakes.<br>Check the recordings it links.</span></div>`);
    }
  }

  // ---------- Scenes ----------

  const ROOM = ['Good. Can she look at the beta first?', 'Then let’s move it to the 15th.'];
  const AFTER = { note: { ...SYNC }, todos: [VENUE, { ...CALL }], next: { icon: 'calendar-outline', title: 'Lunch with Sam', at: 'Fri at 12 PM · Google Calendar' } };

  const SCENES = {
    // Home page: always on the recording screen. The room talks, you ask, and it keeps listening.
    hero: async (p) => {
      p.cutLive({ clock: 0, time: '9:42' });
      await p.wait(1900);
      await p.say('Priya wants the deck before Thursday’s call.');
      await p.wait(400);
      await p.ask('Okay. Hey Onvoice, that one’s for Josh.', { q: 'That one’s for Josh.', a: 'Got it, “Send Priya the deck” is for Josh. Off your list.', undo: true });
      await p.wait(2300);
      await p.ask('And when can she start?', { q: 'And when can she start?', a: 'On the 3rd, after her notice period.' });
      p.rest();
      await p.wait(2000);
      for (const line of ROOM) {
        await p.say(line);
        await p.wait(700);
      }
      await p.wait(1500);
      p.$('.p-talk').classList.add('is-leaving');
      await p.wait(600);
    },

    'still-home': async (p) => { p.cut('home'); },

    // Product: seven things to ask.
    lunch: async (p) => {
      p.cutLive({ lines: ['We should catch up properly.', 'Friday works for me.'], time: '9:58' });
      await p.wait(500);
      await p.ask('Hey Onvoice, put lunch with Sam on Friday at noon.', { q: 'Put lunch with Sam on Friday at noon.', a: 'Lunch with Sam added to your Google Calendar.', undo: true });
      await p.wait(1500);
      await p.tap('[data-fold]');
      await p.back({ recording: '4:22', next: AFTER.next });
    },
    remind: async (p) => {
      p.cutLive({ lines: ['I keep forgetting to ring home.'], time: '9:59' });
      await p.wait(500);
      await p.ask('Hey Onvoice, remind me at three to call Mom.', { q: 'Remind me at three to call Mom.', a: 'I’ll remind you at 3 PM.', undo: true });
      await p.wait(1500);
      await p.go('lock', ['3:00']);
      await p.wait(500);
      p.$('.p-lock__stack').innerHTML = alert('Reminder', 'Call Mom');
    },
    sent: async (p) => {
      p.cutLive({ lines: ['Anything left before Thursday?'], time: '10:02' });
      await p.wait(500);
      await p.ask('Hey Onvoice, I sent Priya the deck.', { q: 'I sent Priya the deck.', a: 'Done. Took “Send Priya the deck” off your list.', undo: true });
      await p.wait(1300);
      await p.tap('[data-fold]');
      await p.back({ recording: '4:22' });
      await p.check('Send Priya the deck');
    },
    doc: async (p) => {
      p.cutLive({ lines: ROOM, time: '10:24' });
      await p.wait(500);
      await p.ask('Hey Onvoice, make a doc of what we just decided.', { q: 'Make a doc of what we just decided.', a: 'Writing “What we decided”. It’s on your screen.' });
      await p.wait(900);
      await p.go('page', ['What we decided', 'Today · 10:24 AM', doc(DECIDED)]);
    },
    chart: async (p) => {
      p.cutLive({ lines: ['It’s been a week of meetings.'], time: '10:26' });
      await p.wait(500);
      await p.ask('Hey Onvoice, chart how much I recorded this week.', { q: 'Chart how much I recorded this week.', a: 'Drawing “Your week”. It’s on your screen.' });
      await p.wait(900);
      await p.go('page', ['Your week', 'Today · 10:26 AM', chart()]);
    },
    when: async (p) => {
      p.cutLive({ lines: ['We need someone on the launch.', 'What about Priya?'], time: '10:27' });
      await p.wait(500);
      await p.ask('Hey Onvoice, when did Priya say she could start?', { q: 'When did Priya say she could start?', a: 'On the 3rd, after her notice period.', think: 1300 });
    },
    claude: async (p) => {
      p.cutLive({ lines: ['Priya should hear from us today.'], time: '10:24' });
      await p.wait(500);
      await p.ask('Hey Onvoice, ask Claude to draft the follow-up.', { q: 'Ask Claude to draft the follow-up.', a: 'Asking Claude.' });
      await p.wait(1100);
      await p.go('reply');
    },

    // Product: a follow-up with no wake phrase.
    follow: async (p) => {
      p.cutLive({ lines: ['We need both of them on the launch.'], time: '10:27' });
      await p.wait(700);
      await p.ask('Hey Onvoice, when can Priya start?', { q: 'When can Priya start?', a: 'On the 3rd, after her notice period.' });
      await p.wait(2000);
      await p.ask('And Sam?', { q: 'And Sam?', a: 'Sam can start on the 10th.' });
      p.rest();
      await p.wait(2600);
      await p.tap('.p-voice b');
      p.voice('Voice mode off: say “hey Onvoice”');
      p.$('.p-asked').classList.remove('is-on');
      p.follow();
      await p.wait(2600);
    },

    // A day: seven moments, each played once as it reaches you.
    'day-lock': async (p) => {
      p.cut('lock', ['8:55']);
      await p.wait(700);
      p.$('.p-lock__stack').innerHTML = activity(true);
    },
    'day-deck': async (p) => {
      p.cutLive({ time: '9:42', clock: 47 });
      await p.say('Priya wants the deck before Thursday’s call.');
      await p.wait(300);
      await p.ask('Okay. Hey Onvoice, that one’s for Josh.', { q: 'That one’s for Josh.', a: 'Got it, “Send Priya the deck” is for Josh. Off your list.', undo: true });
    },
    'day-note': async (p) => {
      // Already written when you get there, so nothing plays in.
      p.cut('note', { waiting: true }, '10:31');
    },
    'day-lunch': async (p) => {
      p.cutLive({ lines: ['We should catch up properly.', 'Friday works for me.'], time: '12:10', clock: 611 });
      await p.wait(500);
      await p.ask('Hey Onvoice, put lunch with Sam on Friday at noon.', { q: 'Put lunch with Sam on Friday at noon.', a: 'Lunch with Sam added to your Google Calendar.', undo: true });
    },
    'day-bio': async (p) => {
      p.cut('lock', ['4:35'], '4:35');
      await p.wait(700);
      p.$('.p-lock__stack').innerHTML = `${alert('Are you in Bio right now?', 'It started at 4:30 PM.')}<div class="p-picks enter"><span>On my way</span><span>Skipping today</span><span data-sick>I’m sick</span></div>`;
      await p.wait(1700);
      const tap = p.tap('[data-sick]');
      p.$('[data-sick]').classList.add('is-picked');
      await tap;
      await p.wait(400);
      await p.go('draft');
    },
    'day-doc': async (p) => {
      p.cutLive({ lines: ['Let’s split problem set 4.', 'And two practice questions each.'], time: '6:20', clock: 1204 });
      await p.wait(500);
      await p.ask('Hey Onvoice, make a doc of the plan we just agreed.', { q: 'Make a doc of the plan we just agreed.', a: 'Writing “Study plan for Thursday”. It’s on your screen.' });
      await p.wait(900);
      await p.go('page', ['Study plan for Thursday', 'Today · 6:20 PM', doc(STUDY), 'Study group']);
    },
    'day-chat': async (p) => {
      p.cut('chat', undefined, '11:10');
      await p.wait(600);
      await p.question('What did we decide about the beta?', ['It moves to *the~15th*, so Priya can review it first. Josh is writing the release notes, due Thursday.'], [['Weekly sync', 'Today'], ['Call with Priya', 'Yesterday']]);
    },
  };

  const LOOPS = new Set(['hero', 'follow']);

  function mount(host) {
    const p = new Phone(host);
    const name = host.dataset.scene;
    let started = false;
    const begin = () => {
      if (started || !name) return;
      started = true;
      p.play(SCENES[name], LOOPS.has(name));
    };
    if (still || !('IntersectionObserver' in window)) {
      p.wake(true);
      begin();
      return p;
    }
    // The first frame is drawn right away, so a phone is never empty as it scrolls in.
    begin();
    // data-on-scroll: holds its first frame until the page has actually been scrolled.
    let ready = !host.hasAttribute('data-on-scroll');
    let seen = false;
    if (!ready) {
      const go = () => {
        if (window.scrollY <= 8) return;
        ready = true;
        window.removeEventListener('scroll', go);
        p.wake(seen);
      };
      window.addEventListener('scroll', go, { passive: true });
      go();
    }
    new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      seen = (e.isIntersecting && e.intersectionRatio >= Math.min(0.35, (innerHeight * 0.4) / e.boundingClientRect.height));
      p.wake(ready && seen);
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.35, 0.5] }).observe(host);
    return p;
  }

  document.documentElement.classList.add('js');
  const start = () => {
    document.querySelectorAll('.iph[data-scene]').forEach(mount);
  };
  // How long a scene takes, found by running it on a phone nobody sees with the waiting left out.
  const lengths = new Map();
  async function length(scene) {
    if (!lengths.has(scene)) {
      const p = new Phone(document.createElement('div'));
      p.dry = true;
      p.spent = 0;
      await scene(p);
      lengths.set(scene, p.spent);
    }
    return lengths.get(scene);
  }

  window.OnvoicePhone = { SCENES, still, mount, length };
  start();
})();
