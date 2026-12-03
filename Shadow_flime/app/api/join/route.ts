import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { nickname } = await req.json();
    const clean = String(nickname || "").trim();
    if (clean.length < 2 || clean.length > 32 || !/^[\p{L}\p{N}_ .-]+$/u.test(clean)) {
      return NextResponse.json({error:"Ник должен содержать от 2 до 32 символов"},{status:400});
    }
    const db = supabaseAdmin();
    const {data: giveaway,error:gErr}=await db.from("giveaways").select("id,capacity,status").eq("status","active").maybeSingle();
    if(gErr || !giveaway) return NextResponse.json({error:"Сейчас нет активного розыгрыша"},{status:404});
    const {count}=await db.from("participants").select("*",{count:"exact",head:true}).eq("giveaway_id",giveaway.id);
    if((count || 0) >= giveaway.capacity) return NextResponse.json({error:"Все места уже заняты"},{status:409});
    const {error}=await db.from("participants").insert({giveaway_id:giveaway.id,nickname:clean});
    if(error?.code === "23505") return NextResponse.json({error:"Этот ник уже участвует"},{status:409});
    if(error) return NextResponse.json({error:"Не удалось зарегистрировать участника"},{status:500});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Некорректный запрос"},{status:400}); }
}
