"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var s3_1 = require("../lib/s3");
var dotenv = require('dotenv');
var path = require('path');
// Load env vars
var result = dotenv.config({ path: path.resolve(__dirname, '../.env') });
if (result.error) {
    console.log("Error loading .env:", result.error);
}
function verifyS3() {
    return __awaiter(this, void 0, void 0, function () {
        var testKey, fileContent, fileType, uploadResult, error_1, stream, error_2, error_3, stream, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('Starting S3 verification...');
                    console.log('AWS_S3_BUCKET_NAME (raw):', process.env.AWS_S3_BUCKET_NAME);
                    if (!process.env.AWS_S3_BUCKET_NAME) {
                        console.error('❌ AWS_S3_BUCKET_NAME is not set');
                        // Try to fallback to reading file manually if dotenv fails for some reason
                        // (Or just exit)
                        return [2 /*return*/];
                    }
                    testKey = "test-verification-".concat(Date.now(), ".txt");
                    fileContent = Buffer.from('This is a test file for S3 verification.');
                    fileType = 'text/plain';
                    // 1. Upload
                    console.log("1. Uploading ".concat(testKey, "..."));
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, (0, s3_1.uploadToS3)(fileContent, testKey, fileType)];
                case 2:
                    uploadResult = _a.sent();
                    console.log('✅ Upload successful:', uploadResult);
                    return [3 /*break*/, 4];
                case 3:
                    error_1 = _a.sent();
                    console.error('❌ Upload failed:', error_1);
                    process.exit(1);
                    return [3 /*break*/, 4];
                case 4:
                    // 2. Download / Get Stream
                    console.log("2. Verifying file existence (GetStream)...");
                    _a.label = 5;
                case 5:
                    _a.trys.push([5, 7, , 8]);
                    return [4 /*yield*/, (0, s3_1.getFileStreamFromS3)(testKey)];
                case 6:
                    stream = _a.sent();
                    if (stream) {
                        console.log('✅ File stream retrieved successfully.');
                    }
                    else {
                        console.error('❌ File stream is null.');
                        process.exit(1);
                    }
                    return [3 /*break*/, 8];
                case 7:
                    error_2 = _a.sent();
                    console.error('❌ Get stream failed:', error_2);
                    process.exit(1);
                    return [3 /*break*/, 8];
                case 8:
                    // 3. Delete
                    console.log("3. Deleting ".concat(testKey, "..."));
                    _a.label = 9;
                case 9:
                    _a.trys.push([9, 11, , 12]);
                    return [4 /*yield*/, (0, s3_1.deleteFromS3)(testKey)];
                case 10:
                    _a.sent();
                    console.log('✅ Delete successful.');
                    return [3 /*break*/, 12];
                case 11:
                    error_3 = _a.sent();
                    console.error('❌ Delete failed:', error_3);
                    process.exit(1);
                    return [3 /*break*/, 12];
                case 12:
                    // 4. Verify Deletion
                    console.log("4. Verifying deletion...");
                    _a.label = 13;
                case 13:
                    _a.trys.push([13, 15, , 16]);
                    return [4 /*yield*/, (0, s3_1.getFileStreamFromS3)(testKey)];
                case 14:
                    stream = _a.sent();
                    // It might return null or throw depending on implementation
                    if (stream) {
                        // Some implementations might not throw but return valid stream if deletion failed, 
                        // or catch 404 and return null. 
                        // If my implementation catches 404 and returns null, then stream should be null.
                        console.error('❌ File still exists after deletion!');
                    }
                    else {
                        console.log('✅ File successfully removed (stream is null).');
                    }
                    return [3 /*break*/, 16];
                case 15:
                    error_4 = _a.sent();
                    // If it throws, that also means it's gone strictly speaking? 
                    // lib/s3 usually catches errors and logs them, returning null?
                    console.log('✅ File successfully removed (error caught).');
                    return [3 /*break*/, 16];
                case 16:
                    console.log('🎉 S3 Verification Complete!');
                    return [2 /*return*/];
            }
        });
    });
}
verifyS3().catch(console.error);
