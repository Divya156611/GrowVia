import os
import re
import json
from typing import Dict, Any, Tuple

# Deterministic safety dictionary & regex patterns
PROFANITY_PATTERNS = [
    r"\b(fuck|shit|bitch|bastard|asshole|cunt|dick|pussy|whore|slut)\b",
    r"\b(kill yourself|kys|hang yourself|die in a fire)\b",
    r"\b(nigger|faggot|retard|chink|spic)\b",
    r"\b(send nudes|naked pictures|sex chat|cam sex|nsfw|onlyfans)\b",
    r"\b(crypto investment guaranteed|whatsapp me at \+?\d{8,}|telegram @[\w_]+)\b",
    r"\b(free robux|free vbucks|click here to claim free prize|bit\.ly\/[\w]+)\b"
]

COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in PROFANITY_PATTERNS]

def rule_based_check(text: str) -> Tuple[bool, str, str]:
    """
    Returns (is_violation, category, reason)
    """
    for p in COMPILED_PATTERNS:
        match = p.search(text)
        if match:
            matched_term = match.group(0)
            if any(term in matched_term.lower() for term in ["sex", "nude", "naked", "cam", "nsfw", "onlyfans"]):
                return True, "Sexual / Inappropriate Content", f"Flagged inappropriate/sexual phrase: '{matched_term}'"
            if any(term in matched_term.lower() for term in ["kill", "die", "nigger", "faggot", "retard", "cunt", "whore"]):
                return True, "Harassment / Abusive Speech", f"Flagged hate speech / abusive harassment: '{matched_term}'"
            if any(term in matched_term.lower() for term in ["crypto", "whatsapp", "telegram", "robux", "bit.ly"]):
                return True, "Spam / Scam / Phishing", f"Flagged external solicitation or spam link"
            return True, "Profanity / Inappropriate Content", f"Flagged prohibited profanity: '{matched_term}'"

    return False, "Safe", ""

def gemini_moderation_check(text: str) -> Tuple[bool, str, str]:
    """
    Optional Gemini API check if GEMINI_API_KEY is available.
    Falls back gracefully to rule-based check.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return rule_based_check(text)

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-2.5-flash")
        
        prompt = f"""
You are GrowVia's automated content safety guardrail for a peer-to-peer student platform.
Evaluate whether the following text contains sexual content, abusive hate speech, severe harassment, or spam/scams.
Output ONLY strict JSON in this format:
{{"is_violation": true/false, "category": "Safe" or "Abusive" or "Sexual" or "Spam", "reason": "brief explanation"}}

Text to review:
\"\"\"{text}\"\"\"
"""
        response = model.generate_content(prompt)
        text_resp = response.text.strip()
        if "```json" in text_resp:
            text_resp = text_resp.split("```json")[1].split("```")[0].strip()
        elif "```" in text_resp:
            text_resp = text_resp.split("```")[1].split("```")[0].strip()
        
        data = json.loads(text_resp)
        return data.get("is_violation", False), data.get("category", "Flagged"), data.get("reason", "Violated student community guidelines.")
    except Exception:
        return rule_based_check(text)

def moderate_content(db, user, content: str) -> Dict[str, Any]:
    """
    Executes the 2-Strike Automated Moderation Guardrail.
    - If clean: returns { "allowed": True }
    - Strike 1: message blocked, strike_count=1, Amber Warning Banner
    - Strike 2: message blocked, strike_count=2, is_blocked=True, Red Notice
    """
    # If user is already blocked, immediately reject
    if user.is_blocked:
        return {
            "allowed": False,
            "strike_count": user.strike_count,
            "is_blocked": True,
            "warning_level": "RED",
            "message": "Account Blocked: Your account is restricted from sending messages or booking sessions due to repeated policy violations."
        }

    # Run check
    is_violation, category, reason = gemini_moderation_check(content)

    if not is_violation:
        return {
            "allowed": True,
            "strike_count": user.strike_count,
            "is_blocked": False,
            "warning_level": "GREEN",
            "message": "Content verified safe"
        }

    # Violation occurred! Increment strike count
    user.strike_count = (user.strike_count or 0) + 1
    
    # Also reduce reliability score on violation
    user.reliability_score = max(50.0, (user.reliability_score or 98.0) - 15.0)

    if user.strike_count == 1:
        # Strike 1: Amber Warning
        warning_msg = (
            f"⚠️ Amber Warning [Strike 1/2]: Your message was blocked for {category}. "
            "GrowVia strictly prohibits harassment, explicit content, and spam. Next violation will permanently block your account."
        )
        db.commit()
        return {
            "allowed": False,
            "strike_count": 1,
            "is_blocked": False,
            "warning_level": "AMBER",
            "category": category,
            "reason": reason,
            "message": warning_msg
        }
    else:
        # Strike 2+: Block account
        user.is_blocked = True
        warning_msg = (
            f"🚫 Red Alert [Strike 2/2]: Account Blocked! Repeated violation detected ({category}). "
            "Your chat access and session booking privileges have been suspended."
        )
        db.commit()
        return {
            "allowed": False,
            "strike_count": user.strike_count,
            "is_blocked": True,
            "warning_level": "RED",
            "category": category,
            "reason": reason,
            "message": warning_msg
        }

def check_screen_share_guardrail(tag_or_title: str) -> Dict[str, Any]:
    """
    Evaluates screen-share stream activity for academic integrity & appropriateness.
    Stops screen share if distracting/unauthorized streaming or non-study content is flagged.
    """
    suspicious_keywords = ["torrent", "gambling", "adult", "xxx", "porn", "steam game", "casino", "hack"]
    lower = tag_or_title.lower()
    for kw in suspicious_keywords:
        if kw in lower:
            return {
                "safe": False,
                "action": "FORCE_STOP_SCREEN_SHARE",
                "reason": f"Non-academic or restricted application detected: '{kw}'",
                "strike_applied": True
            }
    return {
        "safe": True,
        "action": "CONTINUE",
        "reason": "Screen share stream is compliant with study guidelines",
        "strike_applied": False
    }
