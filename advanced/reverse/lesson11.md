---
layout: page
title: "進階 Reverse 11：虛擬機保護概念"
---

### 概念講解

虛擬機保護（VM Protection）並非 VMware 或 VirtualBox 那種系統層虛擬化，而是保護工具在二進位中內嵌一套自定義指令集（ISA），把原本的程式邏輯編譯成位元組碼（bytecode），再隨 binary 帶入一個虛擬機解釋器執行。解釋器由分發器（dispatcher）與處理器表（handler table）組成，反覆從 bytecode 取得 opcode、解碼、跳轉到對應的 handler 執行，真正的業務邏輯不以原生 CPU 指令呈現，而是隱藏在位元組碼與 handler 行為之中。

這類保護的核心組件包括：bytecode 本身（來賓程式碼）、分發器迴圈（fetch-decode-dispatch，決定下一條指令在哪）、handler table（每個 opcode 對應一段處理邏輯）、VM 上下文（VM 寄存器與標誌通常儲存在記憶體結構中，而非實體 CPU 寄存器）、操作數解碼規則。從外部觀看，原生 CPU 只在跑解釋器，Ghidra 反編譯出來多半是一個巨大的 switch 與間接跳轉，看不出實際驗證邏輯，這正是 VM 保護想要達到的「提高逆向成本」。

常見誤解有幾點。第一，以為 VM 保護就是要把程式丟進虛擬機器裡執行，事實上這是軟體層級的自定義指令集，與硬體虛擬化無關。第二，以為加了 VM 保護就無法逆向，實際上只是把難度從「讀組譯」提高到「還原自定義 ISA + handler 語義」，仍可透過 devirtualization 攻破。第三，以為有自動化工具能一鍵還原原始碼，實際上每個保護工具、甚至每次編譯的 handler 表與 opcode 編碼都不同，通常需要寫客製化腳本。第四，以為每個 opcode 一對一對應一條原始指令，實際上 handler 可能拆分、合併指令，或插入偽條件分支干擾分析。第五，以為動態追蹤一次就拿到全部 bytecode，實際上部分位元組碼可能在運行時才解密、自我修改，或帶有反除錯檢查。

在 CTF 裡，VM 保護常見於 keygenme 與 crackme，crackmes.one 有專門的 VM 分類，picoCTF 的 reversing 題目也偶爾出現自定義指令集。解題流程通常是：找出分發器與 handler table、反推每個 opcode 的語義、將 bytecode 反組譯成可讀指令、再找出通過檢查的輸入條件。這與上一課的符號執行相呼應，可將符號執行應用在單一 handler 上，自動推導 opcode 與操作數的邏輯關係，減少人工逐條分析的負擔，是進階逆向從「讀程式」邁向「寫自動化工具」的典型課題。

### 指令與工具

- Ghidra：靜態反編譯，找到分發器大迴圈、handler table 位址，以及每個 opcode 對應的 handler 函式，從 bytecode 角度還原實際邏輯。
- gdb：動態追蹤 VM 執行，觀察分發器如何取得 opcode、pc 如何更新、handler 執行後的記憶體與暫存器變化，用來確認 handler 語義。
- objdump / readelf：檢視 ELF 區段、符號表與 .rodata，找出 bytecode 陣列位置，判斷是否有加密或壓縮。
- Python：撰寫 devirtualization 腳本，把位元組碼序列反組譯成可讀偽指令，或處理動態追蹤所得的執行軌跡。
- angr：可選擇對單一 handler 做符號執行，推導 opcode 與操作數的邏輯關係，減少手動分析每個 handler 的工作量。
- QEMU / 隔離環境：若需執行未知或可疑保護樣本，務必在 QEMU 虛擬機或容器等隔離環境中進行，不要在主機直接執行。
- x64dbg / xdbg：Windows 平台常見 VM crackme 的動態除錯工具，觀察 handler 分派與堆疊操作，視題目平台選用。

### 作業

下列練習請自行編譯、執行與逆向，不要請他人給密碼或 flag：

練習一：微型 VM bytecode 檢查
將以下 C 程式碼儲存為 vm_check1.c，自行以 gcc 編譯後，用 Ghidra 找出分發器與 handler table，反推每個 opcode 語義，再解析 bytecode 陣列，找出讓程式印出 Accepted 的輸入條件。

```c
#include <stdio.h>
#include <string.h>

#define NREG 4

typedef struct {
    unsigned char r[NREG];
    int pc;
    int running;
    int zf;
} VM;

enum {
    OP_LDI = 1,
    OP_IN  = 2,
    OP_XOR = 3,
    OP_ADD = 4,
    OP_CMP = 5,
    OP_JNZ = 6,
    OP_OUT = 7,
    OP_HLT = 8
};

static const unsigned char bytecode[] = {
    OP_LDI, 0, 0x1B,
    OP_IN,  1, 0,
    OP_XOR, 2, 0, 1,
    OP_CMP, 2, 3,
    OP_JNZ, 2, 20,
    OP_LDI, 0, 0x1B,
    OP_IN,  1, 1,
    OP_XOR, 2, 0, 1,
    OP_CMP, 2, 3,
    OP_JNZ, 2, 20,
    OP_LDI, 0, 0x1B,
    OP_IN,  1, 2,
    OP_XOR, 2, 0, 1,
    OP_CMP, 2, 3,
    OP_JNZ, 2, 20,
    OP_LDI, 3, 0x5A,
    OP_JNZ, 3, 20,
    OP_OUT, 0,
    OP_HLT,
    OP_LDI, 3, 0,
    OP_OUT, 0,
    OP_HLT
};

static void vm_run(VM *vm, const unsigned char *code, int code_len,
                   const unsigned char *input, int input_len) {
    vm->pc = 0; vm->running = 1; vm->zf = 0;
    for (int i = 0; i < NREG; i++) vm->r[i] = 0;
    int ip = 0;
    while (vm->running && ip < code_len) {
        unsigned char op = code[ip++];
        switch (op) {
            case OP_LDI: {
                unsigned char d = code[ip++];
                unsigned char imm = code[ip++];
                vm->r[d] = imm;
                break;
            }
            case OP_IN: {
                unsigned char d = code[ip++];
                unsigned char idx = code[ip++];
                vm->r[d] = (idx < input_len) ? input[idx] : 0;
                break;
            }
            case OP_XOR: {
                unsigned char d = code[ip++];
                unsigned char a = code[ip++];
                unsigned char b = code[ip++];
                vm->r[d] = vm->r[a] ^ vm->r[b];
                break;
            }
            case OP_ADD: {
                unsigned char d = code[ip++];
                unsigned char a = code[ip++];
                unsigned char b = code[ip++];
                vm->r[d] = (unsigned char)(vm->r[a] + vm->r[b]);
                break;
            }
            case OP_CMP: {
                unsigned char a = code[ip++];
                unsigned char b = code[ip++];
                vm->zf = (vm->r[a] == vm->r[b]) ? 1 : 0;
                break;
            }
            case OP_JNZ: {
                unsigned char cond = code[ip++];
                unsigned char target = code[ip++];
                if (vm->r[cond]) ip = target;
                break;
            }
            case OP_OUT: {
                unsigned char d = code[ip++];
                printf("%s\n", vm->r[d] ? "Accepted" : "Rejected");
                break;
            }
            case OP_HLT:
                vm->running = 0;
                break;
        }
    }
}

int main(int argc, char *argv[]) {
    VM vm;
    const unsigned char *input = (argc > 1) ? (const unsigned char *)argv[1] : (const unsigned char *)"";
    vm_run(&vm, bytecode, sizeof(bytecode), input, argc > 1 ? (int)strlen(argv[1]) : 0);
    return 0;
}
```

練習二：間接分派與 handler 表反組譯
將以下程式碼儲存為 vm_check2.c，同樣自行編譯與逆向。此版本以函式指標陣列間接分派 opcode，並加入一組偽條件分支，練習在 Ghidra 中透過交叉參考找到 handler table，並區分真正的檢查邏輯與干擾碼。

```c
#include <stdio.h>
#include <string.h>

#define NREG 4

typedef struct {
    unsigned char r[NREG];
    int zf;
} VM;

typedef void (*handler_fn)(VM *, const unsigned char **pc, const unsigned char *input,
                           int input_len, int *input_idx);

static void h_ldi(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    unsigned char d = (*pc)[1];
    unsigned char imm = (*pc)[2];
    v->r[d] = imm;
    *pc += 3;
}
static void h_in(VM *v, const unsigned char **pc, const unsigned char *input,
                 int input_len, int *input_idx) {
    unsigned char d = (*pc)[1];
    v->r[d] = (*input_idx < input_len) ? input[*input_idx] : 0;
    (*input_idx)++;
    *pc += 2;
}
static void h_xor(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    unsigned char d = (*pc)[1];
    unsigned char a = (*pc)[2];
    unsigned char b = (*pc)[3];
    v->r[d] = v->r[a] ^ v->r[b];
    *pc += 4;
}
static void h_cmp(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    unsigned char a = (*pc)[1];
    unsigned char b = (*pc)[2];
    v->zf = (v->r[a] == v->r[b]) ? 1 : 0;
    *pc += 3;
}
static void h_jnz(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    unsigned char cond = (*pc)[1];
    unsigned char target = (*pc)[2];
    (void)cond;
    if (v->zf == 0) *pc += target;
    else *pc += 3;
}
static void h_out(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    unsigned char d = (*pc)[1];
    printf("%s\n", v->r[d] ? "Accepted" : "Rejected");
    *pc += 2;
}
static void h_hlt(VM *v, const unsigned char **pc, const unsigned char *input,
                  int input_len, int *input_idx) {
    (void)input; (void)input_len; (void)input_idx;
    v->r[0] = 0;
    *pc += 1;
}

static handler_fn table[] = {NULL, h_ldi, h_in, h_xor, NULL, h_cmp, h_jnz, h_out, h_hlt};

static const unsigned char bytecode2[] = {
    1,0,0x1B, 2,1, 3,2,0,1, 5,2,3, 6,2,8,
    1,0,0x1B, 2,1, 3,2,0,1, 5,2,3, 6,2,8,
    1,0,0x1B, 2,1, 3,2,0,1, 5,2,3, 6,2,8,
    1,3,0x5A, 5,2,3, 6,2,8,
    7,0, 8, 1,3,0, 7,0, 8
};

int main(int argc, char *argv[]) {
    VM vm;
    memset(&vm, 0, sizeof(vm));
    const unsigned char *pc = bytecode2;
    const unsigned char *input = (argc > 1) ? (const unsigned char *)argv[1] : (const unsigned char *)"";
    int input_len = argc > 1 ? (int)strlen(argv[1]) : 0;
    int input_idx = 0;
    int size = (int)sizeof(bytecode2);
    while ((int)(pc - bytecode2) < size) {
        unsigned char op = *pc++;
        if (op == 0 || op >= (int)(sizeof(table) / sizeof(table[0])) || !table[op]) break;
        table[op](&vm, &pc, input, input_len, &input_idx);
    }
    return 0;
}
```

對應題型：crackmes.one 的 VM / custom ISA crackme、picoCTF reversing 類題目中出現自定義指令集或位元組碼解釋器者，練習時只看題目描述與二進位檔，不索取標準答案。

### 分級提示

提示一方向：先在 Ghidra 中找到分發器大迴圈（通常是巨大的 switch 或間接跳轉表），確認 opcode 取得方式與 pc 更新規律，再逐一反推每個 handler 的操作，把 bytecode 序列還原成條件判斷，找出讓程式印出 Accepted 的輸入條件；遇到間接分派時，用交叉參考找出 handler function table，區分真正的檢查邏輯與干擾分支。

提示二關鍵指令：Ghidra 中用「References / Show references to」追蹤 handler table 與分發器入口；gdb 用 `break *<分發器位址>` 與 `stepi` 單步追蹤 opcode 分派，用 `x/wx` 與 `info registers` 檢視 bytecode、VM 寄存器與 pc 變化。

<details>
<summary>參考作答（展開後僅說明方法，不含挑戰密碼或 flag）</summary>

參考作答應說明：如何在 Ghidra 中辨識分發器迴圈與 handler table，如何透過交叉參考把每個 opcode 對應到 handler 函式，如何反推 operand 編碼與條件分支規則，如何把 bytecode 反組譯成可讀的偽指令並找出通過檢查的輸入條件，以及如何用 gdb 單步驗證 handler 行為。實際的合法輸入與 flag 請自行透過上述方法產出，不在此處給出。
</details>

### 完成勾選

- [ ] 進階 Reverse 11 虛擬機保護概念 已完成。

---

[← 上一課：進階 Reverse 10 符號執行 angr 與 z3](lesson10.html) | [回 Reverse 大綱](../reverse.html) | [下一課：進階 Reverse 12 gdb 進階與 pwndbg →](lesson12.html)